import { z } from "zod";

export const createCategorySchema = {
  body: z.strictObject({
    name: z.string().min(3, "اسم الصنف يجب أن يكون أكثر من 3 أحرف"),
  }),
};

export type createCategoryType = z.infer<typeof createCategorySchema.body>;
