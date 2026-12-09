import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import AppError from "../utils/AppError";

const auth = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError(401, "Authorization token is missing");
      }

      const token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

      if (!token) {
        throw new AppError(401, "Invalid token format");
      }

      const decoded = jwt.verify(token, config.jwt_secret) as {
        id: number;
        role: "attendee" | "organizer";
      };

      if (roles.length > 0 && !roles.includes(decoded.role)) {
        throw new AppError(
          403,
          "You do not have permission to perform this action",
        );
      }

      req.user = decoded;
      next();
    } catch (error: any) {
      if (
        error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError"
      ) {
        next(new AppError(401, "Invalid or expired token"));
      } else {
        next(error);
      }
    }
  };
};

export default auth;
