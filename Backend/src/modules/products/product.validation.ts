import z from "zod";

const productBase = {
  name: z.string().min(1, "الاسم مطلوب"),
  barcode: z.string().min(8, "الباركود يجب أن يكون 8 أرقام على الأقل"),
  price: z.string().min(1, "السعر يجب أن يكون موجب"),
  stock: z.string().min(1, "الكمية يجب أن تكون موجبة"),
  categoryId: z.string().min(1, "معرف الفئة مطلوب"),
};

export const addProductSchema = {
  body: z
    .strictObject(productBase)
    .required()
    .superRefine((data) => {
      if (Number(data.barcode) <= 0) {
        throw new Error("الباركود يجب أن يكون رقم موجب");
      }
      if (Number(data.price) <= 0) {
        throw new Error("السعر يجب أن يكون رقم موجب");
      }
      if (Number(data.stock) <= 0) {
        throw new Error("الكمية يجب أن تكون رقم موجب");
      }
    }),
};

export const updateProductSchema = {
  body: z
    .strictObject({
      name: productBase.name.optional(),
      barcode: productBase.barcode.optional(),
      price: productBase.price.optional(),
      stock: productBase.stock.optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "يجب تحديث على الأقل أحد الحقول",
    })
    .superRefine((data) => {
      if (data.barcode !== undefined && Number(data.barcode) <= 0) {
        throw new Error("الباركود يجب أن يكون رقم موجب");
      }
      if (data.price !== undefined && Number(data.price) <= 0) {
        throw new Error("السعر يجب أن يكون رقم موجب");
      }
      if (data.stock !== undefined && Number(data.stock) <= 0) {
        throw new Error("الكمية يجب أن تكون رقم موجب");
      }
    }),
};

export type AddProductSchemaType = z.infer<typeof addProductSchema.body>;
export type UpdateProductSchemaType = z.infer<typeof updateProductSchema.body>;
