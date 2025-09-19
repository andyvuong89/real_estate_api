import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/errorHandler";
import authRouter from "./modules/auth/auth.route";
// import postRouter from "./routes/post.route";

dotenv.config();

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/v1/auth", authRouter);
// app.use("/api/posts", postRouter);

// Health check endpoint
app.get("/api/v1/health", (req: Request, res: Response) => {
  res.send("API is running");
});

app.use(errorHandler);

export default app;
