import type { NextFunction, Request, Response } from "express";
import { ProductRepo } from "../../DB/repos/product.repo.js";
import type {
  AddProductSchemaType,
  UpdateProductSchemaType,
} from "./product.validation.js";
import { Op } from "sequelize";

export class ProductService {
  _productRepo = new ProductRepo();
  constructor() {}

  //======================adminDashboard======================
  //===add product===
  addProduct = async (req: Request, res: Response, next: NextFunction) => {
    const { name, barcode, price, stock } = req.body as AddProductSchemaType;

    if (barcode) {
      const existingProduct = await this._productRepo.findById(Number(barcode));
      if (existingProduct) {
        return res.status(400).json({ message: "الباركود مسجل مسبقاً" });
      }
    }
    const existingProductByName = await this._productRepo.findOne({ name });
    if (existingProductByName) {
      return res.status(400).json({ message: "اسم المنتج مسجل مسبقاً" });
    }

    const product = await this._productRepo.create({
      name,
      barcode: Number(barcode),
      price: Number(price),
      stock: Number(stock),
    });
    return res.status(201).json({ message: "تم إضافة المنتج", product });
  };

  //===update product===
  updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    const { name, barcode, price, stock } = req.body as UpdateProductSchemaType;
    const { productId } = req.params;

    const existingProduct = await this._productRepo.findOne({
      id: Number(productId),
      isActive: true,
    });

    if (!existingProduct) {
      return res.status(404).json({ message: "المنتج غير موجود" });
    }

    if (barcode && Number(barcode) !== existingProduct.barcode) {
      const existingProductByBarcode = await this._productRepo.findOne({
        barcode: Number(barcode),
        id: { [Op.ne]: productId },
      });
      if (existingProductByBarcode) {
        return res.status(400).json({ message: "الباركود مسجل مسبقاً" });
      }
    }

    if (name && name !== existingProduct.name) {
      const existingProductByName = await this._productRepo.findOne({
        name,
        id: { [Op.ne]: productId },
      });
      if (existingProductByName) {
        return res.status(400).json({ message: "اسم المنتج مسجل مسبقاً" });
      }
    }

    let updateData: any = {};
    if (name) updateData.name = name;
    if (barcode) updateData.barcode = barcode;
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;

    const [updatedCount] = await this._productRepo.updateOne(
      { id: productId },
      updateData,
    );

    if (updatedCount === 0) {
      return res.status(400).json({ message: "فشل في تحديث المنتج" });
    }

    const updatedProduct = await this._productRepo.findById(Number(productId));

    return res
      .status(200)
      .json({ message: "تم تحديث المنتج", product: updatedProduct });
  };

  //===delete product===
  deleteProduct = async (req: Request, res: Response, next: NextFunction) => {
    const { productId } = req.params as { productId: string };

    const product = await this._productRepo.findOne({
      id: Number(productId),
      isActive: true,
    });
    if (!product) {
      return res.status(404).json({ message: "المنتج غير موجود" });
    }

    await this._productRepo.softDelete(Number(productId));
    return res.status(200).json({ message: "تم حذف المنتج" });
  };

  //===getAllProducts===
  getProducts = async (req: Request, res: Response, next: NextFunction) => {
    const page = Number(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit; //start from 0, 10, 20, 30, ...

    const result = await this._productRepo.findWithPagination({
      where: { isActive: true },
      limit,
      offset,
      order: [["name", "ASC"]],
    });
    const TotalPages = Math.ceil(result.count / limit);
    return res.status(200).json({
      message: "تم جلب المنتجات",
      products: result.rows,
      pagination: {
        currentPage: page,
        totalPages: TotalPages,
        totalProducts: result.count,
        hasNext: page < TotalPages,
        hasPrev: page > 1,
      },
    });
  };

  //====getProductByBarcode====
  getProductByBarcode = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const { barcode } = req.params as { barcode: string };

    const product = await this._productRepo.findOne({
      barcode: Number(barcode),
      isActive: true,
    });
    if (!product) {
      return res.status(404).json({ message: "المنتج غير موجود" });
    }
    return res.status(200).json({ message: "تم جلب المنتج", product });
  };

  //====getProductByName====
  getProductByName = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const { name } = req.query as { name: string };

    const product = await this._productRepo.findOne({
      name,
      isActive: true,
    });
    if (!product) {
      return res.status(404).json({ message: "المنتج غير موجود" });
    }
    return res.status(200).json({ message: "تم جلب المنتج", product });
  };
}

export default new ProductService();
