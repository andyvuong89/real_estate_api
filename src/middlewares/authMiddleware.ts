import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";
import jwt from "jsonwebtoken";

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Unauthorized", 401);
  }

  const token = authHeader.split(" ")[1];

  try {
    const decode = jwt.verify(token, process.env.JWT_SECRET_KEY!) as {
      userId: string;
      role: "ADMIN" | "USER";
      status: "ACTIVE" | "INACTIVE";
    };

    req.user = decode;
    next();
  } catch (err) {
    throw new AppError("Invalid or expired token", 401);
  }
};
