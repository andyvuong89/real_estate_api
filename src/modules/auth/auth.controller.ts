import { Request, Response } from "express";
import { loginSchema, registerSchema } from "./auth.schema";
import {
  loginUser,
  registerUser,
  forgotPassword,
  resetPassword,
} from "./auth.service";

export const registerHandler = async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);

  //   If validation fails, return 400 with errors
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.issues,
    });
  }

  const user = await registerUser(parsed.data);
  res.status(201).json({ success: true, data: user });
};

export const loginHandler = async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);

  //   If validation fails, return 400 with errors
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: parsed.error.issues,
    });
  }

  const { user, token } = await loginUser(parsed.data);

  res
    .cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Set to true in production
      sameSite: "lax",
      maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days
    })
    .status(200)
    .json({ success: true, user, token });
};

export const logoutHandler = async (req: Request, res: Response) => {
  res.clearCookie("token");
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

export const forgotPasswordHandler = async (req: Request, res: Response) => {
  const { email } = req.body;

  await forgotPassword(email);
  res.status(200).json({
    success: true,
    message: "Password reset email sent if user exists",
  });
};

export const resetPasswordHandler = async (req: Request, res: Response) => {
  const { token, newPassword } = req.body;
  await resetPassword(token, newPassword);
  res
    .status(200)
    .json({ success: true, message: "Password has been reset successfully" });
};
