import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { BookingControllers } from "./booking.controller";

const router = Router();

router.post("/", auth("attendee", "organizer"), BookingControllers.bookTickets);
router.get("/", auth(), BookingControllers.getUserBookings);
router.patch("/:id/cancel", auth(), BookingControllers.cancelBooking);

export const BookingRoutes = router;
