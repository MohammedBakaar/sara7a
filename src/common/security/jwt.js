import jwt from "jsonwebtoken";
import { JWT } from "../../config/config.service.js";
import { tokenTypeEnum } from "../enums/tokenType.enum.js";
import { roleEnum } from "../enums/role.enum.js";
import { get } from "../service/cache.service.js";
import { BadRequestError, NotFoundException, UnauthorizedException } from "../exceptions/exceptions.js";
import { userRepo } from "../../database/index.js";

const createToken = ({
  payload,
  options = {},
  secretKey = JWT.user_access_secretKey,
}) => {
  return jwt.sign(payload, secretKey, options);
};

const getSecret = ({
  tokenType = tokenTypeEnum.access,
  role = roleEnum.user,
}) => {
  // default : access
  let secrets = getRoleSecret(role);
  return tokenType == tokenTypeEnum.refresh ? secrets.refresh : secrets.access;
};
const getRoleSecret = (role) => {
  let secrets;
  switch (role) {
    case roleEnum.admin:
      secrets = {
        access: JWT.admin_access_secretKey,
        refresh: JWT.admin_refresh_secretKey,
      };
      break;
    default:
      secrets = {
        access: JWT.user_access_secretKey,
        refresh: JWT.user_refresh_secretKey,
      };
  }
  return secrets;
};
export const verifyToken = async ({ token, tokenType }) => {
    let { aud, sub, jti, iat } = jwt.decode(token);
  let isRevoked = await get({ key: `user::${sub}::revoke::${jti}` });
  let user = await userRepo.findById({
    id: sub,
    projection: { changeCredentialsAt: 1 },
  });
  let changeCredentialsAt = user.changeCredentialsAt || 0
  if (isRevoked || !user) UnauthorizedException("this token is revoked");
  if (changeCredentialsAt > iat) UnauthorizedException("this token is revoked");
  return jwt.verify(token, getSecret({ tokenType, role: aud[0] }));
};
export const createTokens = ({
  payload,
  options = {},
  role = roleEnum.user,
}) => {
  let secrets = getRoleSecret(role);
  // user or admin keys
  let jti = crypto.randomUUID();

  let accessToken = createToken({
    payload: { jti, ...payload },
    options: { expiresIn: JWT.access_expTime, ...options },
    secretKey: secrets.access,
  });
  let refreshToken = createToken({
    payload: { jti, ...payload },
    options: { expiresIn: JWT.refresh_expTime, ...options },
    secretKey: secrets.refresh,
  });
  return { accessToken, refreshToken };
};
