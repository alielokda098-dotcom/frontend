import z from "zod";

export const orderValidation = {
  items: z.array(
    z.strictObject({
      productId: z.string(),
      quantity: z.string(),
    }),
  ),
};

export const createOrderSchema = {
  body: z.strictObject({
    items: orderValidation.items,
  }),
};

export const updateOrderSchema = {
  body: z.strictObject({
    items: orderValidation.items,
  }),
};

export type CreateOrderType = z.infer<typeof createOrderSchema.body>;
export type UpdateOrderType = z.infer<typeof updateOrderSchema.body>;
