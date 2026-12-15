import nodemailer from "nodemailer";
import { SMTP_DEFAULT_HOST, SMTP_DEFAULT_PORT } from "./smtp.config";

export const mailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? SMTP_DEFAULT_HOST,
    port: Number(process.env.SMTP_PORT ?? SMTP_DEFAULT_PORT),
    secure: false,
});

export async function sendMail(to: string, subject: string, html: string) {
    return mailTransporter.sendMail({ to, subject, html });
}
