import { DbRepository } from "./db.repo.js";
import { RoleType, UserModel } from "../model/user.model.js";

// instance type of User model
export type UserType = InstanceType<typeof UserModel> & {
  id: number;
  name: string;
  username: string;
  password: string;
  role: RoleType;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class UserRepo extends DbRepository<UserType> {
  constructor() {
    super(UserModel);
  }
  
}
