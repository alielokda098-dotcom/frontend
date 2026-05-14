import { Router } from "express";
import PS from "./product.service.js";
import { authentication } from "../../middleware/authentication.js";
import { RoleType } from "../../DB/model/user.model.js";
import { authorization } from "../../middleware/authoriztion.js";
import { Validation } from "../../middleware/validation.js";
import { addProductSchema, updateProductSchema } from "./product.validation.js";

const productRouter = Router();

productRouter.post(
  "/addProduct",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  Validation(addProductSchema),
  PS.addProduct,
);
productRouter.patch(
  "/updateProduct/:productId",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  Validation(updateProductSchema),
  PS.updateProduct,
);

productRouter.patch(
  "/deactivateProduct/:productId",
  authentication(),
  authorization({ accessRoles: [RoleType.admin] }),
  PS.deleteProduct,
);
productRouter.get("/getProducts", authentication(), PS.getProducts);

productRouter.get(
  "/getByBarcode/:barcode",
  authentication(),
  PS.getProductByBarcode,
);
productRouter.get("/getByName", authentication(), PS.getProductByName);

export default productRouter;
