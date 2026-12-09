import type { Request, Response, NextFunction } from "express";
import { EventServices } from "./event.service";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizerId = req.user!.id;
    const result = await EventServices.createEvent(organizerId, req.body);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string | undefined;
    const result = await EventServices.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await EventServices.getSingleEvent(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const EventControllers = {
  createEvent,
  getAllEvents,
  getSingleEvent,
};
