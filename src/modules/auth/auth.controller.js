import { Router } from "express";
import {
  auth,
  response,
  tokenTypeEnum,
  validation,
} from "../../common/index.js";
import * as authservice from "./auth.service.js";
import { loginSchema, signUpSchema } from "./auth.validation.js";
export const authController = Router();

authController.post("/signup", validation(signUpSchema), async (req, res) => {
  let result = await authservice.signUp(req.validate.body);
  response({
    res,
    status: 201,
    data: result,
    message: "User created successfully",
  });
});

authController.post("/login", validation(loginSchema), async (req, res) => {
  let result = await authservice.login(req.validate.body);
  response({
    res,
    status: 200,
    data: result,
    message: "you logged in successfully",
  });
});
authController.post("/confirm-email", async (req, res) => {
  await authservice.confirmEmail(req.body)
  response({
    res,
    message:"email confirmed"
  })
})
authController.post("/resend-otp", async (req, res) => {
  await authservice.resendOtp(req.body)
  response({
    res,
    message:`New OTP send to${req.email ?? `your email`}`  
  })
})
authController.post("/loginWithGmail", async (req, res) => {
  let { tokens, status } = await authservice.loginWithGmail(req.body);
  response({
    res,
    status,
    data: tokens,
    message:
      status == 200
        ? "you logged in successfully"
        : "User created successfully",
  });
});
authController.get(
  "/rotate-token",
  auth({ tokenType: tokenTypeEnum.refresh }),
  async(req, res) => {
    let payload = req.payload;
    let result = await authservice.rotateToken(req.user, payload);
    response({
      res,
      status: 200,
      data: result,
      message: "new access token returned",
    });
  },
);
authController.post(
  "/logout",
  auth({ tokenType: tokenTypeEnum.refresh }),
  async (req, res, next) => {
    let message = await authservice.logout(req.payload , req.body);
    response({ res, status: 200 ,message});
  },
);
