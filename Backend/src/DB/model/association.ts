//import { CategoryModel } from "./category.model.js";

import { CategoryModel } from "./category.model.js";
import { OrderModel } from "./order.model.js";
import { OrderItemModel } from "./orderItem.model.js";
import { ProductModel } from "./product.model.js";
import { UserModel } from "./user.model.js";

export const setupAssociations = () => {
  // Order - OrderItem
  OrderModel.hasMany(OrderItemModel, {
    foreignKey: "orderId",
    as: "items",
  });
  OrderItemModel.belongsTo(OrderModel, {
    foreignKey: "orderId",
  });

  // Product - OrderItem
  ProductModel.hasMany(OrderItemModel, {
    foreignKey: "productId",
  });
  OrderItemModel.belongsTo(ProductModel, {
    foreignKey: "productId",
    as: "product",
  });

  // User - Order
  UserModel.hasMany(OrderModel, {
    foreignKey: "userId",
    as: "orders",
  });
  OrderModel.belongsTo(UserModel, {
    foreignKey: "userId",
    as: "user",
  });

  // Category - Product
  CategoryModel.hasMany(ProductModel, {
    foreignKey: "categoryId",
    as: "products",
  });
  ProductModel.belongsTo(CategoryModel, {
    foreignKey: "categoryId",
    as: "category",
  });
};
