import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/appError.js";
import type { RoleType } from "../DB/model/user.model.js";

export const authorization = ({
  accessRoles = [],
}: {
  accessRoles: RoleType[];
}) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!accessRoles || accessRoles.length === 0) {
      throw new AppError("authorization roles not configured", 500);
    }

    if (!req.decoded) {
      throw new AppError("User not authenticated", 401);
    }

    if (!accessRoles.includes(req.decoded.role as RoleType)) {
      throw new AppError("unauthorized", 401);
    }
    return next();
  };
};
