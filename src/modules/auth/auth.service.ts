import prisma from "../../config/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppError } from "../../utils/AppError";
import { LoginInput, RegisterInput } from "./auth.schema";
import { send } from "process";
import { sendResetPasswordEmail } from "../../utils/mailer";
import { ca } from "zod/v4/locales";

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
      role: "USER",
      status: "ACTIVE",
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

  if (user.status !== "ACTIVE") {
    throw new AppError("User account is inactive", 403);
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // Generate JWT token
  const token = jwt.sign(
    { userId: user.id, role: user.role, status: user.status },
    process.env.JWT_SECRET_KEY || "andy_vuong_real_estate_secret_key",
    { expiresIn: "3d" }
  );

  const { password, ...safeUser } = user;

  return { user: safeUser, token };
};

export const forgotPassword = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.status !== "ACTIVE") {
    throw new AppError("User account is inactive", 403);
  }

  // Generate a short-lived token (e.g., 15 minutes)
  const token = jwt.sign(
    { userId: user.id, role: user.role, status: user.status },
    process.env.JWT_SECRET_KEY || "andy_vuong_real_estate_secret_key",
    { expiresIn: "15m" }
  );

  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  await sendResetPasswordEmail(user.email, resetUrl);
};

export const resetPassword = async (token: string, newPassword: string) => {
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET_KEY || "andy_vuong_real_estate_secret_key"
    ) as { userId: string; role: string; status: string };
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: decoded.userId },
      data: { password: hashedPassword },
    });
  } catch (error) {
    throw new AppError("Invalid or expired token", 400);
  }
};
