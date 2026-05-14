import { z } from "zod";
import { RoleType } from "../../DB/model/user.model.js";

const userBaseSchema = {
  name: z.string().min(3, "الاسم 3 أحرف على الأقل"),
  username: z.string().min(3, "اسم المستخدم 3 أحرف على الأقل"),
  password: z.string().min(6, "كلمة المرور 6 أحرف على الأقل"),
  role: z.enum(Object.values(RoleType) as [string, ...string[]]),
};

//add user
export const addUserSchema = {
  body: z.strictObject(userBaseSchema).required(),
};

//update user
export const updateUserSchema = {
  body: z.strictObject({
    name: userBaseSchema.name.optional(),
    username: userBaseSchema.username.optional(),
    password: userBaseSchema.password.optional(),
    role: userBaseSchema.role.optional(),
  }),
};

//sign in
export const signInSchema = {
  body: z
    .strictObject({
      username: userBaseSchema.username,
      password: userBaseSchema.password,
    })
    .required(),
};

export type AddUserSchemaType = z.infer<typeof addUserSchema.body>;
export type UpdateUserSchemaType = z.infer<typeof updateUserSchema.body>;
export type SignInSchemaType = z.infer<typeof signInSchema.body>;
