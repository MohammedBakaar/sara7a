import {
  BadRequestError,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/exceptions.js";
import { JWT } from "../../config/config.service.js";
import {
  createTokens,
  decryption,
  del,
  delByPrefix,
  encryption,
  get,
  myCompare,
  myHash,
  providerEnum,
  roleEnum,
  set,
  ttl

} from "./../../common/index.js";
import { userRepo } from "../../database/repo/user.repo.js";
import { OAuth2Client } from "google-auth-library";
import {
  userOTPKey,
  userRevokeBase,
  userRevokeKey,
  userSubjectedOTPKey,
} from "../../common/service/keys.js";
import { logoutEnum } from "../../common/enums/logout.enum.js";
import { emailEvent } from "../../common/events/email.event.js";
import { emailEnum } from "../../common/enums/email.enum.js";
import { object } from "zod";

const Client = new OAuth2Client();

export const signUp = async (body) => {
  body.provider = providerEnum.system;
  let { firstName, lastName, email, password, phone } = body;
  if (!firstName || !lastName || !email || !password || !phone) {
    throw BadRequestError("All fields are required");
  }
  let found = await userRepo.findOne({
    filter: { email },
    projection: { email: 1, password: 1 },
  });
  if (found) {
    throw NotFoundException("Invalid email or password");
  }
  body.password = await myHash({ plainText: password });
  body.phone = encryption(body.phone);
  let user = await userRepo.create({ data: body });
  console.log(user);
  
  await createAndSendOtp({ user, subject: emailEnum.signup });
  return;
};
const createAndSendOtp = async ({ user, ttl = 600, subject }) => {
  let otp = Math.ceil(Math.random() * 1000000)
    .toString()
    .padStart(6, "3");
  await set({
    key: userSubjectedOTPKey({ id: user._id, subject }),
    value: otp,
    ttl,
  });
  emailEvent.emit(subject, {
    otp,
    receivers:  user.email ,
  });
};
export const login = async (body) => {
  let { email, password } = body;
  if (!email || !password) {
    throw BadRequestError("All fields are required");
  }
  const user = await userRepo.findOne({ filter: { email } });
  if (!user) {
    throw NotFoundException("Invalid email or password");
  }
  let matchPassword = await myCompare({
    plainText: password,
    hash: user.password,
  });
  if (!matchPassword) {
    throw NotFoundException("Invalid email or password");
  }
  user.phone = decryption(user.phone);
  let tokens = createTokens({
    payload: { sub: user.id },
    options: { audience: [user.role] },
    role: user.role,
  });

  return tokens;
};
export const rotateToken = async (user, payload) => {
  let accessIAT = payload.iat * 1000;
  let accessEXPIN = JWT.access_expTime * 1000;
  let accessEXPAT = accessIAT + accessEXPIN;
  let now = Date.now();
  if (now < accessEXPAT) BadRequestError("token is still active");
  let { accessToken } = createTokens({ payload: { sub: user.id } });
  let { jti, sub, exp } = payload;
  await RevokeTokens({ jti, sub, exp });
  return accessToken;
};
export const loginWithGmail = async (data) => {
  const token = await Client.verifyIdToken({
    idToken: data.idToken,
  });
  let { sub, email_verified, email, given_name, family_name, picture } =
    token.getPayload();
  const userId = sub;
  if (!email_verified) {
    UnauthorizedException("Email is not verified");
  }
  let user = await userRepo.findOne({ filter: { email } });
  let status = 200;
  if (!user) {
    user = await userRepo.create({
      data: {
        firstName: given_name,
        lastName: family_name,
        email,
        image: picture,
        provider: providerEnum.google,
      },
    });
    status = 201;
  }
  return {
    tokens: createTokens({
      payload: { sub: user.id },
      options: { audience: [user.role] },
      role: user.role,
    }),
    status,
  };
};
export const logout = async (
  { jti, sub, exp },
  { action = logoutEnum.device },
) => {
  switch (action) {
    case logoutEnum.device:
      await RevokeTokens({ jti, sub, exp });
      return { message: "user logged out" };
      break;
    default:
      await delByPrefix({ prefix: userRevokeBase({ sub, jti }) });
      await userRepo.updateOne({
        filter: { _id: sub },
        update: { changeCredentialsAt: Math.ceil(Date.now() / 1000) },
      });
      return;
      break;
  }
};
const RevokeTokens = async ({ jti, sub, exp }) => {
  let ttl = exp - Math.ceil(Date.now() / 1000);
  await set({ key: userRevokeKey({ sub, jti }), value: 1, ttl });
};
export const confirmEmail = async ({ email, otp }) => {
  if (!email || !otp) BadRequestError("all fields are required");
  let user = await userRepo.findOne({ filter: { email } });
  if (!user) NotFoundException("user not found");
  let stored = await get({ key: userSubjectedOTPKey({ id: user._id , subject:emailEnum.signup }) });
  if (stored != otp) BadRequestError("invalid otp");
 await del({
   keys: userSubjectedOTPKey({ id: user._id, subject: emailEnum.signup }),
 });
   user.emailConfirmed = true;
  await user.save();
  return;
};
export const resendOtp = async ({ email, subject }) => {
  if (!Object.values(emailEnum).includes(subject)) {
    BadRequestError("unknown subject")
  }
  let user = await userRepo.findOne({
    filter: {
      $and: [{ email }, { emailConfirmed: false }]
    }
  })
  if (!user || user.emailConfirmed ) NotFoundException("Email not found or already confirmed")
  let otp = await ttl({ key: userSubjectedOTPKey({ id: user._id, subject }) })
  if (otp > 0) BadRequestError("otp still valid")
  
  await createAndSendOtp({ user, subject })
  return
}
