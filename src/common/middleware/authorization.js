import { userRepo } from "../../database/index.js";
import { tokenTypeEnum } from "../enums/tokenType.enum.js";
import {
  BadRequestError,
  UnauthorizedException,
} from "../exceptions/exceptions.js";
import { verifyToken } from "../security/index.js";

export const auth = ({ tokenType = tokenTypeEnum.access }) => {
  return async (req, res, next) => {
    let token = req.headers.authorization;
    if (!token) BadRequestError("token is not provided");
    token = token.split(" ")[1];
    let { user, payload } = await authLogic({ token,tokenType });
    req.user = user;
    req.payload = payload;
    next();
  };
};
export const authLogic = async ({ token, tokenType = tokenTypeEnum.access }) => {
  let payload = await verifyToken({ token, tokenType });
  let user = await userRepo.findById({ id: payload.sub });
  if (!user.emailConfirmed) {
    UnauthorizedException("Email is not confirmed");
  }
  return { user, payload };
};
