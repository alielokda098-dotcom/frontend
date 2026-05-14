import type { JwtPayload } from "jsonwebtoken";
import type { UserType } from "../DB/repos/user.repo.js";

declare module "express-serve-static-core" {
  interface Request {
    user?: UserType;
    decoded?: JwtPayload;
  }
}
