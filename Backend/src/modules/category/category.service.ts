import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/appError.js";
import { CategoryRepo } from "../../DB/repos/category.repo.js";

export class CategoryService {
  _categoryRepo = new CategoryRepo();
  constructor() {}

  //===========create order===========
  createCategory = async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body as { name: string };

    if (!name) {
      throw new AppError("اسم الصنف مطلوب", 400);
    }
    const nameExist = await this._categoryRepo.findOne({ where: { name } });
    if (nameExist) {
      throw new AppError("اسم الصنف موجود بالفعل", 400);
    }
    const newCategory = await this._categoryRepo.create({ name });
    return res.status(201).json({
      status: "success",
      message: "تم إنشاء الصنف بنجاح",
      data: newCategory,
    });
  };
}

export default new CategoryService();
