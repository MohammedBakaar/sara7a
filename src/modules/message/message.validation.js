import z, { file } from "zod"
import { generalFields, filterTypeEnum } from "../../common/index.js";

export const createMessageSchema = (lang = 1) => 
    z.object({
      body: z.strictObject({
        receiverId: generalFields(lang).userId,
        senderId: generalFields(lang).userId.optional(),
        content: z.string().min(5).max(5000).optional(),
      }),
      files:z.array(generalFields(lang).file)
    }).superRefine(({ body, files }, ctx) => {
      
      if (files.length < 1 && !body.content)
      {
        ctx.addIssue({
          message: " message can't be empty",
          code: "custom",
          path:["body" , "content"]
        })
      }
    })
  ;
export const getAllMessageSchema = (lang = 1) =>
  z.object({
    query: z.strictObject({
      page: z.coerce.number().default(1),
      limit: z.coerce.number().default(5),
      type: z.enum(filterTypeEnum).default(filterTypeEnum.all),
    }),
  }); 
export const deleteMessageSchema = (lang = 1) =>
  z.object({
    params: z.strictObject({
      messageId : generalFields(lang).userId
    })
      
  }); 