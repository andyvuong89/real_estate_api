import { Role, Status } from "@prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: Role;
        status: Status;
      };
    }
  }
}
