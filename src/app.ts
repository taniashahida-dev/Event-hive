import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";
import globalErrorHandler from "./middleware/error.middleware";

import auth from "./middleware/auth.middleware";

const app: Application = express();

app.use(express.json());
app.use(express.text());

app.use("/api/v1/auth",authRoute)


app.get("/test-organizer", auth("organizer"), (req, res) => {
  res.json({ success: true, user: req.user });
});

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Tania",
  });
});
app.use(globalErrorHandler);
export default app;