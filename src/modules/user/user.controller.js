import { Router } from "express";
import {
  auth,
  authentication,
  response,
  roleEnum,
  tokenTypeEnum,
  validation,
} from "../../common/index.js";
import * as userService from "./user.service.js";
import { userProfileSchema } from "./user.validate.js";
import {
  fileTypes,
  multerMiddleware,
  processFile,
} from "../../common/middleware/multer.js";

export const userController = Router();

userController.get(
  "/profile",
  auth({ tokenType: tokenTypeEnum.access }),
  authentication(roleEnum.user),
  async (req, res) => {
    response({
      res,
      status: 200,
      data: req.user,
      message: "Profile fetched successfully",
    });
  },
);

userController.get(
  "/user-profile/:userId",
  validation(userProfileSchema),
  async (req, res) => {
    let user = await userService.getUserProfile(req.validate.params.userId);
    response({
      res,
      status: 200,
      data: user,
      message: "Profile fetched successfully",
    });
  },
);
userController.get(
  "/admin-profile",
  auth({ tokenType: tokenTypeEnum.access }),
  authentication(roleEnum.admin),
  async (req, res) => {
    response({
      res,
      status: 200,
      data: req.user,
      message: "Profile fetched successfully",
    });
  },
);
userController.put(
  "/update",
  auth({ tokenType: tokenTypeEnum.access }),
  async (req, res) => {
    let result = await userService.updateUser(req.user, req.body);
    response({
      res,
      status: 201,
      data: result,
      message: "User updated successfully",
    });
  },
);
userController.post(
  "/image",
  multerMiddleware({ storageFile: "users", types: fileTypes.pdf }).single(
    "image",
  ),
  processFile({ types: fileTypes.pdf, storageFile: "users" }),
  async (req, res) => {
    console.log({ file: req.file });

    response({
      res,
      status: 201,
      data: req.file,
    });
  },
);
userController.post(
  "/images",
  multerMiddleware({ storageFile: "users", types: fileTypes.image }).array(
    "image",
    5,
  ),
  processFile({ storageFile: "users", types: fileTypes.image }),
  async (req, res) => {
    console.log({ file: req.files });

    response({
      res,
      status: 201,
      data: req.files,
    });
  },
);
