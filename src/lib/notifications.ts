import nodemailer from "nodemailer";
import { NotificationChannel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { BRAND_CONFIG } from "@/config/brand";

function interpolateTemplate(
  template: string,
  variables: Record<string, string | number>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    variables[key] !== undefined ? String(variables[key]) : ""
  );
}

export async function sendTemplatedNotification(params: {
  templateKey: string;
  channel: NotificationChannel;
  recipient: string;
  variables: Record<string, string | number>;
  fallbackSubject?: string;
  fallbackBody?: string;
}) {
  const { templateKey, channel, recipient, variables, fallbackSubject, fallbackBody } = params;

  const template = await prisma.notificationTemplate.findUnique({
    where: { key: templateKey },
  });

  const subject = template?.subject
    ? interpolateTemplate(template.subject, variables)
    : fallbackSubject || `${BRAND_CONFIG.name} Notification`;
  const body = template?.body
    ? interpolateTemplate(template.body, variables)
    : fallbackBody || "";

  let status = "LOGGED";
  let errorDetail: string | null = null;

  if (
    channel === "EMAIL" &&
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  ) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || BRAND_CONFIG.supportEmail,
        to: recipient,
        subject,
        text: body,
        html: `<div style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#0f172a">
          <h2 style="color:#1d4ed8">${BRAND_CONFIG.name}</h2>
          <p>${body.replace(/\n/g, "<br/>")}</p>
          <hr style="border:none;border-top:1px solid #e2e8f0;margin:20px 0" />
          <p style="font-size:12px;color:#64748b">Support: ${BRAND_CONFIG.supportEmail}</p>
        </div>`,
      });
      status = "SENT";
    } catch (err) {
      console.error("SMTP dispatch failed:", err);
      errorDetail = err instanceof Error ? err.message : "SMTP send error";
      status = "FAILED";
    }
  } else if (
    channel === "WHATSAPP" &&
    process.env.WHATSAPP_API_URL &&
    process.env.WHATSAPP_API_TOKEN
  ) {
    try {
      const res = await fetch(process.env.WHATSAPP_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
        },
        body: JSON.stringify({ to: recipient, message: body }),
      });
      status = res.ok ? "SENT" : "FAILED";
    } catch (err) {
      console.error("WhatsApp dispatch failed:", err);
      status = "FAILED";
    }
  }

  await prisma.notificationLog.create({
    data: {
      channel,
      recipient,
      templateKey,
      subject: channel === "EMAIL" ? subject : null,
      body,
      status,
    },
  });

  return { status, subject, body, errorDetail };
}
