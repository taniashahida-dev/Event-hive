import { Router } from "express";
import auth from "../../middleware/auth.middleware";
import { EventControllers } from "./event.controller";

const router = Router();

router.post("/", auth("organizer"), EventControllers.createEvent);
router.get("/", EventControllers.getAllEvents);
router.get("/:id", EventControllers.getSingleEvent);
router.patch("/:id", auth("organizer"), EventControllers.updateEvent);
router.delete("/:id", auth("organizer"), EventControllers.deleteEvent);

export const EventRoutes = router;
