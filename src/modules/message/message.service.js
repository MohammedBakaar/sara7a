import { NotFoundException } from "../../common/exceptions/exceptions.js";
import { filterTypeEnum } from "../../common/index.js";
import { MessageRepo, userRepo } from "../../database/index.js";
import { MessageModel } from "../../database/models/message.model.js";

export const createMessage = async (
  { content, receiverId },
  attachments,
  user,
) => {
  let receiver = await userRepo.findById({ id: receiverId });
  if (!receiver) {
    NotFoundException("receiver not found");
  }
  let message = await MessageRepo.create({
    data: {
      receiverId: receiverId,
      ...(content ? { content } : {}),
      ...(user?._id ? { senderId: user._id } : {}),
      ...(attachments.length > 0
        ? { attachments: attachments.map((att) => att.path) }
        : {}),
    },
  });
  return message;
};
export const getAllMessage = async (user, { limit, page, type }) => {
  let filter = {};
  switch (type) {
    case filterTypeEnum.receive:
      filter = { receiverId: user._id };
      break;
    case filterTypeEnum.send:
      filter = { senderId: user._id };
      break;
    case filterTypeEnum.all:
      filter = {
        $or: [{ receiverId: user._id }, { senderId: user._id }],
      };
      break;
  }
  let messages = await MessageRepo.find({ filter, limit, page });
  let totalDocs = await MessageModel.countDocuments();
  let currPage = page;
  let totalPages = Math.ceil(totalDocs / limit)
  let hasNextPage = page < totalPages
  let hasPrevPage = page > 1

  return {
    data: messages,
    metadata: {
      totalDocs,
      currPage,
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
  };
};
export const deleteMessage = async (user , {messageId}) => {
  let data =  await MessageRepo.deleteOne({
    filter: {
      _id: messageId,
      receiverId : user._id
    }
  })
  if (!data || !data.deletedCount) NotFoundException("Message not found");
  return data
}