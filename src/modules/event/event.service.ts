import { pool } from "../../db";
import AppError from "../../utils/AppError";

const createEvent = async (organizerId: number, payload: any) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    !total_seats ||
    price === undefined
  ) {
    throw new AppError(400, "All fields are required");
  }

  if (total_seats <= 0 || price < 0) {
    throw new AppError(400, "Invalid total_seats or price");
  }

  const result = await pool.query(
    `INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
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

const updateEvent = async (id: string, organizerId: number, payload: any) => {
  const eventId = Number(id);
  if (isNaN(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);
  const existingEvent = eventResult.rows[0];

  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to update this event");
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
  const setClauses: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  for (const field of allowedFields) {
    if (payload[field] !== undefined) {
      if (field === "total_seats") {
        const newTotalSeats = Number(payload.total_seats);
        if (isNaN(newTotalSeats) || newTotalSeats <= 0) {
          throw new AppError(400, "Total seats must be greater than 0");
        }

        const soldResult = await pool.query(
          `SELECT COALESCE(SUM(tickets_booked), 0) AS sold 
           FROM bookings 
           WHERE event_id = $1 AND status = 'confirmed'`,
          [eventId],
        );
        const soldTickets = Number(soldResult.rows[0].sold);

        if (newTotalSeats < soldTickets) {
          throw new AppError(
            400,
            "New total seats cannot be less than already sold tickets",
          );
        }

        const newAvailableSeats = newTotalSeats - soldTickets;

        setClauses.push(`total_seats = $${paramIndex++}`);
        values.push(newTotalSeats);

        setClauses.push(`available_seats = $${paramIndex++}`);
        values.push(newAvailableSeats);
      } else {
        if (field === "price" && Number(payload.price) < 0) {
          throw new AppError(400, "Price cannot be negative");
        }
        setClauses.push(`${field} = $${paramIndex++}`);
        values.push(payload[field]);
      }
    }
  }

  if (setClauses.length === 0) {
    throw new AppError(400, "No valid fields provided for update");
  }

  setClauses.push(`updated_at = NOW()`);

  values.push(eventId);
  const query = `
    UPDATE events 
    SET ${setClauses.join(", ")} 
    WHERE id = $${paramIndex} 
    RETURNING *
  `;

  const updatedResult = await pool.query(query, values);
  return updatedResult.rows[0];
};

const deleteEvent = async (id: string, organizerId: number) => {
  const eventId = Number(id);
  if (isNaN(eventId)) {
    throw new AppError(400, "Invalid event ID");
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);
  const existingEvent = eventResult.rows[0];

  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  const confirmedBookings = await pool.query(
    `SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [eventId],
  );

  if (confirmedBookings.rows.length > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }
  await pool.query(`DELETE FROM events WHERE id = $1`, [eventId]);
};

export const EventServices = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
