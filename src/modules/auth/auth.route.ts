import express from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  loginHandler,
  logoutHandler,
  registerHandler,
} from "./auth.controller";

const router = express.Router();

router.post("/register", asyncHandler(registerHandler));
router.post("/login", asyncHandler(loginHandler));
router.post("/logout", asyncHandler(logoutHandler));

export default router;
