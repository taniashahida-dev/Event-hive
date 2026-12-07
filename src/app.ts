import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";


const app: Application = express();

app.use(express.json());
app.use(express.text());

app.use("/api/v1/auth",authRoute)


app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Tania",
  });
});

export default app;