import nodemailer from "nodemailer";

type ContactEmail = {
  name: string;
  phone: string;
  email?: string;
  message: string;
};

export async function sendContactEmail(contact: ContactEmail) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, CONTACT_EMAIL } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !CONTACT_EMAIL) {
    const missingSettings = [
      !SMTP_HOST && "SMTP_HOST",
      !SMTP_USER && "SMTP_USER",
      !SMTP_PASSWORD && "SMTP_PASSWORD",
      !CONTACT_EMAIL && "CONTACT_EMAIL",
    ].filter(Boolean);
    throw new Error(`Missing email configuration: ${missingSettings.join(", ")}`);
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number");
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || SMTP_USER,
    to: CONTACT_EMAIL,
    replyTo: contact.email || undefined,
    subject: "New message from the BIP Speakers contact form",
    text: [
      `Name: ${contact.name}`,
      `Phone: ${contact.phone}`,
      `Email: ${contact.email || "Not provided"}`,
      "",
      "Message:",
      contact.message,
    ].join("\n"),
  });
}
