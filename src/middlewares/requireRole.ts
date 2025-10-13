import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const requireRole = (role: "ADMIN" | "USER") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user || user.role !== role) {
      throw new AppError("Forbidden: insufficient permissions", 403);
    }

    next();
  };
};
