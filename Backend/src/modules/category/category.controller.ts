import { Router } from "express";
import CS from "./category.service.js";
import { authentication } from "../../middleware/authentication.js";
import { authorization } from "../../middleware/authoriztion.js";
import { Validation } from "../../middleware/validation.js";
import { RoleType } from "../../DB/model/user.model.js";
import { createOrderSchema } from "../orders/order.validation.js";
export const categoryRouter = Router();

categoryRouter.post(
  "/create",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  Validation(createOrderSchema),
  CS.createCategory,
);
