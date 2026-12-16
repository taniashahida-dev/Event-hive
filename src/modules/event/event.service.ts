import { pool } from "../../db";
import AppError from "../../utils/AppError";


const createEvent = async (organizerId: number, payload: any) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  // Check required fields
  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new AppError(400, "All fields are required");
  }

  // Validate text fields
  if (
    typeof title !== "string" || !title.trim() ||
    typeof description !== "string" || !description.trim() ||
    typeof category !== "string" || !category.trim() ||
    typeof location !== "string" || !location.trim()
  ) {
    throw new AppError(400, "Invalid event information");
  }

  // Validate total seats
  if (
    typeof total_seats !== "number" ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0
  ) {
    throw new AppError(
      400,
      "Total seats must be a positive integer"
    );
  }

  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    throw new AppError(
      400,
      "Price must be a valid non-negative number"
    );
  }

  if (
    typeof date !== "string" ||
    isNaN(Date.parse(date))
  ) {
    throw new AppError(400, "Invalid event date");
  }

  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title.trim(),
      description.trim(),
      category.trim(),
      date,
      location.trim(),
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events 
       WHERE title ILIKE $1 OR description ILIKE $1 
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
    return result.rows;
  }

  const result = await pool.query(
    `SELECT * FROM events ORDER BY created_at DESC`,
  );
  return result.rows;
};

const getSingleEvent = async (id: string) => {
  const eventId = Number(id);
  if (isNaN(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);
  const event = eventResult.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  const organizerResult = await pool.query(
    `SELECT id, name, email FROM users WHERE id = $1`,
    [event.organizer_id],
  );

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    location: event.location,
    total_seats: event.total_seats,
    available_seats: event.available_seats,
    price: event.price,
    organizer_id: event.organizer_id,
    organizer: organizerResult.rows[0],
    created_at: event.created_at,
    updated_at: event.updated_at,
  };
};


const updateEvent = async (
  id: string,
  organizerId: number,
  payload: any
) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  // Reject fields that are not allowed
  const receivedFields = Object.keys(payload || {});

  if (
    receivedFields.length === 0 ||
    receivedFields.some((field) => !allowedFields.includes(field))
  ) {
    throw new AppError(400, "Please provide valid fields for update");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the event row during update
    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );

    const existingEvent = eventResult.rows[0];

    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    if (existingEvent.organizer_id !== organizerId) {
      throw new AppError(
        403,
        "You are not authorized to update this event"
      );
    }

    const setClauses: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    for (const field of allowedFields) {
      if (payload[field] === undefined) {
        continue;
      }

      const value = payload[field];

      if (
        ["title", "description", "category", "location"].includes(field)
      ) {
        if (typeof value !== "string" || !value.trim()) {
          throw new AppError(400, `${field} must be a non-empty string`);
        }

        setClauses.push(`${field} = $${paramIndex++}`);
        values.push(value.trim());
      } else if (field === "date") {
        if (typeof value !== "string" || isNaN(Date.parse(value))) {
          throw new AppError(400, "Invalid event date");
        }

        setClauses.push(`date = $${paramIndex++}`);
        values.push(value);
      } else if (field === "price") {
        const price = Number(value);

        if (!Number.isFinite(price) || price < 0) {
          throw new AppError(400, "Price cannot be negative");
        }

        setClauses.push(`price = $${paramIndex++}`);
        values.push(price);
      } else if (field === "total_seats") {
        const newTotalSeats = Number(value);

        if (
          !Number.isInteger(newTotalSeats) ||
          newTotalSeats <= 0
        ) {
          throw new AppError(
            400,
            "Total seats must be a positive integer"
          );
        }

        // Count all confirmed bookings
        const soldResult = await client.query(
          `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
           FROM bookings
           WHERE event_id = $1 AND status = 'confirmed'`,
          [eventId]
        );

        const soldTickets = Number(soldResult.rows[0].sold);

        if (newTotalSeats < soldTickets) {
          throw new AppError(
            400,
            "New total seats cannot be less than already sold tickets"
          );
        }

        const newAvailableSeats = newTotalSeats - soldTickets;

        setClauses.push(`total_seats = $${paramIndex++}`);
        values.push(newTotalSeats);

        setClauses.push(`available_seats = $${paramIndex++}`);
        values.push(newAvailableSeats);
      }
    }

    if (setClauses.length === 0) {
      throw new AppError(400, "No valid fields provided for update");
    }

    setClauses.push("updated_at = NOW()");

    values.push(eventId);

    const updateQuery = `
      UPDATE events
      SET ${setClauses.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const updatedResult = await client.query(updateQuery, values);

    await client.query("COMMIT");

    return updatedResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


const deleteEvent = async (id: string, organizerId: number) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [eventId]
    );

    const existingEvent = eventResult.rows[0];

    if (!existingEvent) {
      throw new AppError(404, "Event not found");
    }

    if (existingEvent.organizer_id !== organizerId) {
      throw new AppError(
        403,
        "You are not authorized to delete this event"
      );
    }

    const confirmedBookings = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'
       LIMIT 1`,
      [eventId]
    );

    if (confirmedBookings.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete event with confirmed bookings"
      );
    }

    await client.query("DELETE FROM events WHERE id = $1", [eventId]);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const EventServices = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
