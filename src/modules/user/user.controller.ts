import { User } from "@prisma/client";
import prisma from "../../config/prisma";
import { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/AppError";

export const getUsers = async (req: Request, res: Response) => {
  const users = await prisma.user.findMany();
  res.json(users);
};

export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json(user);
};
