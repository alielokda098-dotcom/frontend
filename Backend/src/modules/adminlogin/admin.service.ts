import { RoleType, UserModel } from "../../DB/model/user.model.js";
import { UserRepo } from "../../DB/repos/user.repo.js";
import { Hash } from "../../utils/hash/hash.js";

const userRepo = new UserRepo();

export const adminLogin = async () => {
  const user = await userRepo.findOne({
    role: RoleType.admin,
  });
  if (user) {
    return user;
  }
  const hashedPassword = await Hash("admin123");

  const admin = await userRepo.create({
    name: "مدير النظام",
    username: "admin",
    password: hashedPassword,
    role: RoleType.admin,
    isActive: true,
  });
  console.log("Admin created successfully");
  return admin;
};
