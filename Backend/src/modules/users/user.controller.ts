import { Router } from "express";
import US from "./user.service.js";
import {
  addUserSchema,
  signInSchema,
  updateUserSchema,
} from "./user.validation.js";
import { Validation } from "../../middleware/validation.js";
import { authorization } from "../../middleware/authoriztion.js";
import { RoleType } from "../../DB/model/user.model.js";
import { authentication } from "../../middleware/authentication.js";
const userRouter = Router();

userRouter.post(
  "/addUser",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  Validation(addUserSchema),
  US.addUser,
);

userRouter.patch(
  "/updateUser/:userId",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  Validation(updateUserSchema),
  US.updateUser,
);

userRouter.patch(
  "/deactivateUser/:userId",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  US.deactivateUser,
);

userRouter.post("/signIn", Validation(signInSchema), US.signIn);

userRouter.get(
  "/getAllUsers",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  US.getAllUsers,
);

export default userRouter;
