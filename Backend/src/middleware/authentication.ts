import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/appError.js";
import { verifyToken } from "../utils/token.js";
import { UserRepo, type UserType } from "../DB/repos/user.repo.js";

const userRepo = new UserRepo();

export const authentication = () => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { authorization } = req.headers;
    const [prefix, token] = authorization?.split(" ") || [];

    if (prefix !== process.env.AUTH_PREFIX || !token) {
      throw new AppError("Invalid token format", 401);
    }

    try {
      const decoded = (await verifyToken({
        token,
        signature: process.env.TOKEN_SIGNATURE as string,
      })) as any;
      req.decoded = decoded;
      console.log(decoded.id);

      const user = (await userRepo.findById(decoded.id)) as UserType;

      if (!user) {
        throw new AppError("User not found", 404);
      }
      if (!user.isActive) {
        throw new AppError("User is not active", 403);
      }

      req.user = user;

      return next();
    } catch (err) {
      throw new AppError(
        err instanceof Error ? err.message : "Invalid or expired token",
        401,
      );
    }
  };
};
