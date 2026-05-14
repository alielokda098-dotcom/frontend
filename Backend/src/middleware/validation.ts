import type { Request, Response, NextFunction } from "express";
import type { ZodTypeAny } from "zod";
import { AppError } from "../utils/appError.js";

type ReqType = "body" | "params" | "query" | "headers";
type SchemaType = Partial<Record<ReqType, ZodTypeAny>>;

export const Validation = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: any[] = [];

    for (const key of Object.keys(schema) as ReqType[]) {
      const validator = schema[key];
      if (!validator) continue;

      const result = validator.safeParse(req[key]);

      if (!result.success) {
        errors.push({
          [key]: result.error.issues,
        });
      } else {
        req[key] = result.data;
      }
    }

    if (errors.length) {
      return next(new AppError(JSON.stringify(errors), 400));
    }

    next();
  };
};
