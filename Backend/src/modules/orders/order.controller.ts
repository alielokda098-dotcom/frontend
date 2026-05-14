import { Router } from "express";
import OS from "./order.service.js";
import { createOrderSchema } from "./order.validation.js";
import { Validation } from "../../middleware/validation.js";
import { authentication } from "../../middleware/authentication.js";
import { authorization } from "../../middleware/authoriztion.js";
import { RoleType } from "../../DB/model/user.model.js";

const orderRouter = Router();

//=======create order=======
orderRouter.post(
  "/createOrder",
  authentication(),
  Validation(createOrderSchema),
  OS.createOrder,
);

//=======get orders=======
orderRouter.get("/getOrders", authentication(), OS.getOrders);

//=======get order=======
orderRouter.get("/getOrder/:orderId", authentication(), OS.getOrder);

//=======update order=======
orderRouter.patch(
  "/updateOrder/:orderId",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  OS.updateOrder,
);

//=======delete order=======
orderRouter.delete(
  "/deleteOrder/:orderId",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  OS.deleteOrder,
);

export default orderRouter;
