import type { Response, NextFunction, Request } from "express";
import { RoleType } from "../../DB/model/user.model.js";
import { Compare, Hash } from "../../utils/hash/hash.js";
import type {
  AddUserSchemaType,
  SignInSchemaType,
  UpdateUserSchemaType,
} from "./user.validation.js";
import { UserRepo } from "../../DB/repos/user.repo.js";
import { generateToken } from "../../utils/token.js";
import { Op } from "sequelize";

export class UserService {
  private _userRepo = new UserRepo();
  constructor() {}

  //======================adminDashboard======================

  // =====addUser=====
  addUser = async (req: Request, res: Response, next: NextFunction) => {
    const { name, username, password, role } = req.body as AddUserSchemaType;

    const userExist = await this._userRepo.findOne({ username });
    if (userExist) {
      return res.status(400).json({ message: "المستخدم موجود مسبقا" });
    }
    const hashedPassword = await Hash(password);

    const newUser = await this._userRepo.create({
      name,
      username,
      password: hashedPassword,
      role: role as RoleType,
      isActive: true,
    });
    if (!newUser) {
      return res.status(400).json({ message: "فشل في إنشاء المستخدم" });
    }
    const { password: _, ...userResponse } = newUser.toJSON();

    res.status(201).json({ message: "تم إنشاء المستخدم", user: userResponse });
  };

  //===updateUser (Admin only)===
  updateUser = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params as { userId: string };
    const { username, name, password, role } = req.body as UpdateUserSchemaType;

    const existingUser = await this._userRepo.findOne({
      id: Number(userId),
      isActive: true,
    });
    if (!existingUser) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }

    if (username && username !== existingUser.username) {
      const usernameExists = await this._userRepo.findOne({
        username,
        id: { [Op.ne]: userId },
      });
      if (usernameExists) {
        return res.status(400).json({ message: "اسم المستخدم موجود مسبقا" });
      }
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (username) updateData.username = username;
    if (role) updateData.role = role;
    if (password) {
      updateData.password = await Hash(password);
    }

    // Update user
    const [updatedCount] = await this._userRepo.updateOne(
      { id: userId },
      updateData,
    );

    if (updatedCount === 0) {
      return res.status(400).json({ message: "فشل في تحديث المستخدم" });
    }

    const updatedUser = await this._userRepo.findById(userId);
    if (!updatedUser) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }

    const { password: _, ...userResponse } = updatedUser.toJSON();
    res.status(200).json({
      message: "تم تحديث المستخدم بنجاح",
      user: userResponse,
    });
  };

  //=====GetAllUsers=====
  getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
    const users = await this._userRepo.findAllActive();
    const usersWithOutPassword = users.map((user) => {
      const { password: _, ...userResponse } = user.toJSON();
      return userResponse;
    });
    res.status(200).json({
      message: "تم جلب جميع المستخدمين",
      users: usersWithOutPassword,
    });
  };

  //=====DeactivateUser=====
  deactivateUser = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params as { userId: string };
    const user = await this._userRepo.findOne({
      id: Number(userId),
      isActive: true,
    });

    if (!user) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }

    await this._userRepo.softDelete(Number(userId));

    res.status(200).json({ message: "تم حذف المستخدم بنجاح" });
  };

  //======SignIn=====
  signIn = async (req: Request, res: Response, next: NextFunction) => {
    const { username, password } = req.body as SignInSchemaType;

    const user = await this._userRepo.findOne({ username });

    if (!user) {
      return res.status(404).json({ message: "المستخدم غير موجود" });
    }
    if (!user.isActive) {
      return res.status(400).json({ message: "المستخدم غير نشط" });
    }

    const isPasswordValid = await Compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "كلمة المرور غير صحيحة" });
    }
    const { password: _, ...userResponse } = user.toJSON();

    const accessToken = await generateToken({
      payload: { id: user.id, role: user.role },
      signature: process.env.TOKEN_SIGNATURE!,
      options: { expiresIn: "1y" },
    });

    res.status(200).json({
      message: "تسجيل الدخول بنجاح",
      user: userResponse,
      accessToken,
    });
  };
}

export default new UserService();
