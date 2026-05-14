import { AppError } from "../../utils/appError.js";

//====calculateTotalAmount====
export const calculateTotalAmount = async (items: any[], products: any) => {
  let totalAmount = 0;
  items.forEach((item, i) => {
    totalAmount += products[i].price * Number(item.quantity);
  });
  return totalAmount;
};

//====checkProductStock====
export const checkProductStock = async (
  items: any[],
  Product: any,
  transaction?: any,
) => {
  const products = await Promise.all(
    items.map(async (item) => {
      const product = await Product.findByPk(item.productId, { transaction });

      const quantity = Number(item.quantity);

      if (!product) {
        throw new AppError("المنتج غير موجود", 404);
      }

      if (!product.isActive) {
        throw new AppError("المنتج غير مفعل", 400);
      }

      if (isNaN(quantity) || quantity <= 0) {
        throw new AppError("الكمية يجب أن تكون رقم وأكبر من صفر", 400);
      }

      if (product.stock < quantity) {
        throw new AppError("الكمية المطلوبة غير متوفرة", 400);
      }
      return product;
    }),
  );
  return products;
};

//====decreaseProductStock====
export const decreaseProductStock = async (
  items: any[],
  products: any[],
  transaction?: any,
) => {
  return Promise.all(
    products.map((product: any, index: number) => {
      product.stock -= Number(items[index].quantity);
      return product.save({ transaction });
    }),
  );
};

//====createOrderItems====
export const createOrderItems = async (
  items: any[],
  orderId: number,
  products: any[],
) => {
  return items.map((item, index) => {
    return {
      orderId,
      productId: Number(item.productId),
      quantity: Number(item.quantity),
      price: products[index].price,
    };
  });
};

//=====mergeDuplicateItems=====
export const mergeDuplicateItems = async (
  items: { productId: string; quantity: string }[],
) => {
  const map = new Map<number, number>();

  for (const item of items) {
    const productId = Number(item.productId);
    const quantity = Number(item.quantity);

    const current = map.get(productId) || 0;
    map.set(productId, current + quantity);
  }

  return Array.from(map.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
};
