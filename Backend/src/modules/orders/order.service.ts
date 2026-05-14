import type { NextFunction, Request, Response } from "express";
import { OrderItemRepo } from "../../DB/repos/orderItems.repo.js";
import { OrderRepo } from "../../DB/repos/order.repo.js";
import { sequelize } from "../../DB/connectionDB.js";
import {
  calculateTotalAmount,
  checkProductStock,
  createOrderItems,
  mergeDuplicateItems,
  decreaseProductStock,
} from "./orderFunctions.js";
import { ProductRepo } from "../../DB/repos/product.repo.js";
import type { CreateOrderType } from "./order.validation.js";
import { OrderItemModel } from "../../DB/model/orderItem.model.js";
import { ProductModel } from "../../DB/model/product.model.js";
import { UserModel } from "../../DB/model/user.model.js";
import { AppError } from "../../utils/appError.js";

export class orderService {
  _orderRepo = new OrderRepo();
  _orderItemRepo = new OrderItemRepo();
  _productRepo = new ProductRepo();

  constructor() {}

  //======createOrder======
  createOrder = async (req: Request, res: Response, next: NextFunction) => {
    const transaction = await sequelize.transaction();
    try {
      const { items: rawItems } = req.body as CreateOrderType;
      const userId = req.decoded?.id;
      const mergedItems = await mergeDuplicateItems(rawItems);

      const products = await checkProductStock(
        mergedItems,
        this._productRepo,
        transaction,
      );
      const totalAmount = await calculateTotalAmount(mergedItems, products);

      const order = await this._orderRepo.createWithTransaction(
        {
          userId: Number(userId),
          totalAmount,
        },
        { transaction },
      );

      await this._orderItemRepo.createMany(
        await createOrderItems(mergedItems, order.id, products),
        { transaction },
      );

      await decreaseProductStock(mergedItems, products, transaction);

      const orderWithItems = await this._orderRepo.findByPk(order.id, {
        include: [
          {
            model: UserModel,
            as: "user",
          },
          {
            model: OrderItemModel,
            as: "items",
            include: [
              {
                model: ProductModel,
                as: "product",
              },
            ],
          },
        ],
        transaction,
      });

      await transaction.commit();
      res.status(200).json({
        message: "تم إنشاء الطلب بنجاح",
        الفاتورة: {
          رقم_الفاتورة: orderWithItems.id,
          اسم_الكاشير: orderWithItems.user.name,
          الإجمالي: orderWithItems.totalAmount,
          التاريخ: orderWithItems.createdAt,
          المنتجات: orderWithItems.items.map((item: any) => ({
            اسم_المنتج: item.product.name,
            الكمية: item.quantity,
            الإجمالي_للمنتج: item.price * item.quantity,
          })),
        },
      });
    } catch (error) {
      try {
        if (!(transaction as any).finished) {
          await transaction.rollback();
        }
      } catch {
        // ignore
      }
      next(error);
    }
  };

  //======getOrders======
  getOrders = async (req: Request, res: Response, next: NextFunction) => {
    const page = Number(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit; //start from 0, 10, 20, 30, ...

    const result = await this._orderRepo.findWithPagination({
      limit,
      offset,
      include: [
        {
          model: UserModel,
          as: "user",
        },
        {
          model: OrderItemModel,
          as: "items",
          include: [
            {
              model: ProductModel,
              as: "product",
            },
          ],
        },
      ],
    });
    const TotalPages = Math.ceil(result.count / limit);
    res.status(200).json({
      message: "تم جلب الطلبات بنجاح",
      الطلبات: result.rows.map((order: any) => ({
        رقم_الفاتورة: order.id,
        اسم_الكاشير: order.user.name,
        الإجمالي: order.totalAmount,
        التاريخ: order.createdAt,
        المنتجات: order.items.map((item: any) => ({
          اسم_المنتج: item.product.name,
          الكمية: item.quantity,
          الإجمالي_للمنتج: item.price * item.quantity,
        })),
      })),
      pagination: {
        currentPage: page,
        totalOrders: result.count,
        totalPages: TotalPages,
        hasPrev: page > 1,
        hasNext: page > TotalPages,
      },
    });
  };

  //======getOrder======
  getOrder = async (req: Request, res: Response, next: NextFunction) => {
    const { orderId } = req.params as { orderId: string };
    const order = await this._orderRepo.findById(Number(orderId));
    if (!order) {
      throw new AppError("الطلب غير موجود", 404);
    }
    const orderWithItems = await this._orderRepo.findByPk(Number(orderId), {
      include: [
        {
          model: UserModel,
          as: "user",
        },
        {
          model: OrderItemModel,
          as: "items",
          include: [
            {
              model: ProductModel,
              as: "product",
            },
          ],
        },
      ],
    });
    res.status(200).json({
      message: "تم جلب الطلب بنجاح",
      الفاتورة: {
        رقم_الفاتورة: orderWithItems.id,
        اسم_الكاشير: orderWithItems.user.name,
        الإجمالي: orderWithItems.totalAmount,
        التاريخ: orderWithItems.createdAt,
        المنتجات: orderWithItems.items.map((item: any) => ({
          اسم_المنتج: item.product.name,
          الكمية: item.quantity,
          الإجمالي_للمنتج: item.price * item.quantity,
        })),
      },
    });
  };

  //======updateOrder======
  updateOrder = async (req: Request, res: Response, next: NextFunction) => {
    const transaction = await sequelize.transaction();

    try {
      const { orderId } = req.params as { orderId: string };
      const { items } = req.body;

      const mergedItems = await mergeDuplicateItems(items);

      const order = await this._orderRepo.findByPk(Number(orderId), {
        transaction,
      });

      if (!order) {
        throw new AppError("الطلب غير موجود");
      }

      const orderItems = await this._orderItemRepo.find({
        filter: { orderId: Number(orderId) },
        options: { transaction },
      });

      for (const item of orderItems) {
        const product = await this._productRepo.findByPk(item.productId, {
          transaction,
        });
        if (product) {
          product.stock += item.quantity;
          await product.save({ transaction });
        }
      }

      await this._orderItemRepo.deleteOne(
        { orderId: Number(orderId) },
        { transaction },
      );

      const products = await checkProductStock(
        mergedItems,
        this._productRepo,
        transaction,
      );

      const totalAmount = await calculateTotalAmount(mergedItems, products);

      await this._orderItemRepo.createMany(
        await createOrderItems(mergedItems, Number(orderId), products),
        { transaction },
      );

      await decreaseProductStock(mergedItems, products, transaction);

      order.totalAmount = totalAmount;
      await order.save({ transaction });

      const updatedOrder = await this._orderRepo.findByPk(order.id, {
        include: [
          {
            model: UserModel,
            as: "user",
          },
          {
            model: OrderItemModel,
            as: "items",
            include: [{ model: ProductModel, as: "product" }],
          },
        ],
        transaction,
      });

      await transaction.commit();

      res.status(200).json({
        message: "تم تحديث الطلب بنجاح",
        الفاتورة: {
          اسم_الكاشير: updatedOrder.user.name,
          رقم_الفاتورة: updatedOrder.id,
          الإجمالي: updatedOrder.totalAmount,
          التاريخ: updatedOrder.createdAt,
          المنتجات: updatedOrder.items.map((item: any) => ({
            اسم_المنتج: item.product.name,
            الكمية: item.quantity,
            الإجمالي_للمنتج: item.price * item.quantity,
          })),
        },
      });
    } catch (error) {
      try {
        if (!(transaction as any).finished) {
          await transaction.rollback();
        }
      } catch {
        // ignore
      }
      next(error);
    }
  };

  //======deleteOrder======
  deleteOrder = async (req: Request, res: Response, next: NextFunction) => {
    const transaction = await sequelize.transaction();
    try {
      const { orderId } = req.params as { orderId: string };

      const order = await this._orderRepo.findByPk(Number(orderId), {
        transaction,
      });
      if (!order) {
        throw new AppError("الطلب غير موجود", 404);
      }
      const orderItems = await this._orderItemRepo.find({
        filter: { orderId: Number(orderId) },
        options: { transaction },
      });

      for (const item of orderItems) {
        const product = await this._productRepo.findByPk(item.productId, {
          transaction,
        });

        if (product) {
          product.stock += item.quantity;
          await product.save({ transaction });
        }
      }

      await this._orderItemRepo.deleteOne(
        { orderId: Number(orderId) },
        { transaction },
      );
      await this._orderRepo.hardDelete(Number(orderId), {
        transaction,
      });

      await transaction.commit();

      res.status(200).json({
        message: "تم حذف الطلب بنجاح",
      });
    } catch (error) {
      try {
        if (!(transaction as any).finished) {
          await transaction.rollback();
        }
      } catch {
        // ignore
      }
      next(error);
    }
  };
}
export default new orderService();
