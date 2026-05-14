import { resolve } from "path";
import { config } from "dotenv";
config({ path: resolve("./config/.env") });
import { checkConnection, sequelize } from "./DB/connectionDB.js";
import morgan from "morgan";
import express from "express";
import cors from "cors";
import type { NextFunction, Request, Response } from "express";
const app = express();

import { AppError } from "./utils/appError.js";
import userRouter from "./modules/users/user.controller.js";
import { setupAssociations } from "./DB/model/association.js";
import { adminLogin } from "./modules/adminlogin/admin.service.js";
import productRouter from "./modules/products/product.controller.js";
import orderRouter from "./modules/orders/order.controller.js";
import { UserModel } from "./DB/model/user.model.js";
import { ProductModel } from "./DB/model/product.model.js";
import { OrderModel } from "./DB/model/order.model.js";
import { OrderItemModel } from "./DB/model/orderItem.model.js";
import { categoryRouter } from "./modules/category/category.controller.js";

const port = process.env.PORT;

export const bootstrap = async () => {
  setupAssociations();
  await checkConnection();
  await sequelize.sync().then(() => {
    console.log("All models were synced!...");
  });
  await adminLogin();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan("dev"));
  app.use(cors({ origin: [`http://localhost:3000`] }));

  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    return res.status(200).json({
      message: "cashier API is running...",
    });
  });

  app.use("/users", userRouter);
  app.use("/products", productRouter);
  app.use("/orders", orderRouter);
  app.use("/categories", categoryRouter);

  app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {
    throw new AppError(`invalid url ${req.originalUrl}`, 404);
  });

  app.use(
    (error: AppError, req: Request, res: Response, next: NextFunction) => {
      return res
        .status((error.statusCode as unknown as number) || 500)
        .json({ message: error.message, stack: error.stack });
    },
  );

  app.listen(port, () => {
    console.log(`Server is running on port ${port}.`);
  });
};
