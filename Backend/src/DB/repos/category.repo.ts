import { DbRepository } from "./db.repo.js";
import { CategoryModel } from "../model/category.model.js";

export type CategoryModelType = InstanceType<typeof CategoryModel> & {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class CategoryRepo extends DbRepository<CategoryModelType> {
  constructor() {
    super(CategoryModel);
  }
}
