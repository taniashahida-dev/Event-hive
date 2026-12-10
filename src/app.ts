import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/error.middleware";

import { EventRoutes } from "./modules/event/event.route";
import { BookingRoutes } from "./modules/booking/booking.route";
import { initDB } from "./db";

const app = express();

app.use(express.json());
app.use(express.text());

// Ensure database tables are initialized on serverless cold starts where main() does not run.
app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await initDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/v1/auth",authRoute)
app.use("/api/v1/events", EventRoutes)
app.use("/api/v1/bookings", BookingRoutes);



app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Tania",
  });
});
app.use(globalErrorHandler);
export default app;