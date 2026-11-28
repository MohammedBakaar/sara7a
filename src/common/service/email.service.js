import nodemailer from "nodemailer";
import { gmail } from "../../config/config.service.js";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: gmail.email_address,
    pass: gmail.email_password,
  },
});

export const sendMail = async ({ from = "sara7a", to, subject, html }) => {
  transporter.sendMail({
    from,
    to,
    subject,
    html,
  });
};
