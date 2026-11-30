import nodemailer from "nodemailer";
import { EventEmitter } from "node:events";
import { emailEnum } from "../enums/index.js";
import { sendMail } from "../service/email.service.js";
import { otpTemplate } from "../Templates/otp.template.js";


export const emailEvent = new EventEmitter();


emailEvent.on(emailEnum.signup, async({receivers , otp}) => {
    try {
        await sendMail({
          to: receivers,
          subject: "confirm email",
          html: otpTemplate({ code: otp }),
        });
    } catch (e) {
        console.error(e)
    }
})