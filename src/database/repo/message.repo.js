import { MessageModel } from "../models/message.model.js";
import { baseRepo } from "./base.repo.js";


export const MessageRepo = baseRepo(MessageModel) 