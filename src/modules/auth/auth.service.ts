import prisma from "../../config/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../../utils/AppError";
import { LoginInput, RegisterInput } from "./auth.schema";

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
  });
  if (existingUser) {
    throw new AppError("User with this email already exists", 409);
  }

  // Hash the password (use bcrypt)
  const hashedPassword = await bcrypt.hash(input.password, 10);

  const newUser = await prisma.user.create({
    data: {
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      password: hashedPassword,
    },
  });

  // Remove password before returning
  const { password, ...safeUser } = newUser;
  return safeUser;
};

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // Generate JWT token
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET_KEY || "andy_vuong_real_estate_secret_key",
    { expiresIn: "3d" }
  );

  const { password, ...safeUser } = user;

  return { user: safeUser, token };
};
