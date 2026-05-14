import { DbRepository } from "./db.repo.js";
import { ProductModel } from "../model/product.model.js";

export type ProductType = InstanceType<typeof ProductModel> & {
  id: number;
  name: string;
  barcode: number;
  price: number;
  stock: number;
  //categoryId: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class ProductRepo extends DbRepository<ProductType> {
  constructor() {
    super(ProductModel);
  }
}
