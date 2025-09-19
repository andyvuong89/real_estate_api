import { Router } from "express";
import { getUserById, getUsers } from "./user.controller";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.get("/", asyncHandler(getUsers));
router.get("/:id", asyncHandler(getUserById));

export default router;
