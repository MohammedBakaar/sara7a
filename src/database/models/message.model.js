import  {Schema, Types , model } from "mongoose";


let messageSchema = new Schema(
    {
        receiverId: {
            type: Types.ObjectId,
            required: true
        },
        senderId: {
            type: Types.ObjectId
        },
        content: {
            type: String,
            minLength : 5,
            maxLength: 5000,
            required: function () {
                return this.attachments > 1 
            }
        },
        attachments: {
            type: [String],
            
        }
  },
  {
    timestamps: true,
    strict: true,
    strictQuery: true,
    autoIndex: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
); 


export const MessageModel = model("Message", messageSchema);
