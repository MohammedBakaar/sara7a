import { Router } from "express";
import * as messageService from "./message.service.js";
import {
  authentication,
  response,
  tokenTypeEnum,
  validation,
} from "../../common/index.js";
import {
  fileTypes,
  multerMiddleware,
  processFile,
} from "../../common/middleware/multer.js";
import { createMessageSchema, deleteMessageSchema, getAllMessageSchema } from "./message.validation.js";
import { auth } from "./../../common/index.js";
import { authLogic } from "../../common/middleware/authorization.js";

export const MessageController = Router();
export const optionalAuth = async (req, res, next) => {
  if (req?.headers?.authorization) {
    let token = req.headers.authorization;
    if (!token) BadRequestError("token is not provided");
    token = token.split(" ")[1];
    let { user, payload } = await authLogic({
      token,
      tokenType: tokenTypeEnum.access,
    });
    req.user = user;
    req.payload = payload;
    next();
  } else {
    next();
  }
};
MessageController.post(
  "/",
  optionalAuth,
  multerMiddleware({ storageFile: "messages", types: fileTypes.image }).array(
    "image",
    5,
  ),
  processFile({ types: fileTypes.image }),
  validation(createMessageSchema),
  async (req, res, next) => {
    let data = await messageService.createMessage(
      req.validate.body,
      req.validate.files,
      req.user,
    );
    response({
      res,
      message: "Message created",
      status: 201,
      data,
    });
  },
);

MessageController.get(
  "/all-messages",
  auth({ tokenType: tokenTypeEnum.access }),
  validation(getAllMessageSchema),
  async (req, res, next) => {
    let data = await messageService.getAllMessage(req.user,req.validate.query)
    response({
      res,
      message: "Data fetched",
      data,
    });
  },
);
MessageController.delete(
  "/:messageId",
  auth({ tokenType: tokenTypeEnum.access }),
  validation(deleteMessageSchema),
  async (req, res, next) => {
    let data = await messageService.deleteMessage(req.user,req.validate.params)
    response({
      res,
      message: "Message deleted",
      data,
    });
  },
);
