
import type { ErrorRequestHandler } from "express";
import AppError from "../utils/AppError";

const globalErrorHandler: ErrorRequestHandler = (
  err,
  req,
  res,
  next
) => {
  let statusCode = 500;
  let message = "Something went wrong!";
  let errors: { field?: string; message: string }[] | undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err?.code === "23505") {
    statusCode = 409;
    message = "Duplicate entry found";
  } else if (err?.code === "22P02") {
    statusCode = 400;
    message = "Invalid input format";
  } else if (err instanceof SyntaxError && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON format";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
  });
};

export default globalErrorHandler;
