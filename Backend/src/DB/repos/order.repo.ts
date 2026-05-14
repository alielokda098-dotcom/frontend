import { DbRepository } from "./db.repo.js";
import { OrderModel } from "../model/order.model.js";

export type orderType = InstanceType<typeof OrderModel> & {
  id: number;
  userId: number;
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
};

export class OrderRepo extends DbRepository<orderType> {
  constructor() {
    super(OrderModel);
  }
}
