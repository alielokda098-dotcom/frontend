import { DbRepository } from "./db.repo.js";
import { OrderItemModel } from "../model/orderItem.model.js";

export type orderItemType = InstanceType<typeof OrderItemModel> & {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
};

export class OrderItemRepo extends DbRepository<orderItemType> {
  constructor() {
    super(OrderItemModel);
  }
}
