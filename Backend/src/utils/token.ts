import jwt, { type JwtPayload } from "jsonwebtoken";

export enum TokenType {
  access = "access",
  refresh = "refresh",
}

//============generateToken==============
export const generateToken = async ({
  payload,
  signature,
  options,
}: {
  payload: object;
  signature: string;
  options?: jwt.SignOptions;
}): Promise<string> => {
  return jwt.sign(payload, signature, options);
};

//============verifyToken==============
export const verifyToken = async ({
  token,
  signature,
}: {
  token: string;
  signature: string;
}): Promise<JwtPayload> => {
  return jwt.verify(token, signature) as JwtPayload;
};
