import mysql from "mysql2/promise";
import nodemailer from "nodemailer";

export interface InquiryPayload {
  name: string;
  company: string;
  email: string;
  country: string;
  businessType?: string;
  products?: string;
  notes?: string;
}

/** 读取 WordPress 后台「网站内容 → 询盘·收件邮箱」里填的地址（独立 option，不在公开 REST 中） */
async function getRecipients(conn: mysql.Connection): Promise<string[]> {
  const [rows] = await conn.execute(
    "SELECT option_value FROM wp_options WHERE option_name = 'aesthtany_inquiry_email' LIMIT 1",
  );
  const list = rows as { option_value?: string }[];
  const raw = list[0]?.option_value || "";
  return raw
    .split(/[,，\n]/)
    .map((s) => s.trim())
    .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));
}

/**
 * 询盘通知邮件。
 * - 未填收件邮箱 / 未配 SMTP → 跳过，不影响询盘落库（前台照常成功）。
 * - 返回 { sent, reason } 便于接口日志排查。
 */
export async function sendInquiryMail(
  conn: mysql.Connection,
  p: InquiryPayload,
): Promise<{ sent: boolean; reason?: string; to?: string[] }> {
  const to = await getRecipients(conn);
  if (!to.length) return { sent: false, reason: "NO_RECIPIENT" };

  const {
    SMTP_HOST: host,
    SMTP_PORT: portRaw,
    SMTP_USER: user,
    SMTP_PASS: pass,
    SMTP_FROM: from,
  } = process.env;

  if (!host || !user || !pass) return { sent: false, reason: "SMTP_NOT_CONFIGURED", to };

  const port = Number(portRaw || 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  const lines = [
    `Contact name: ${p.name}`,
    `Company: ${p.company}`,
    `Business email: ${p.email}`,
    `Country / market: ${p.country}`,
    `Business type: ${p.businessType || "—"}`,
    "",
    "Products of interest:",
    p.products || "—",
    "",
    "Import experience / notes:",
    p.notes || "—",
  ];
  const text = `New wholesale enquiry from ${p.company}\n\n${lines.join("\n")}`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.7;color:#2B2623;">
    <h2 style="color:#203A34;">New wholesale enquiry</h2>
    ${lines.map((l) => (l ? `<div>${l.replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</div>` : "<br/>")).join("")}
    <p style="margin-top:24px;color:#888;font-size:12px;">Sent from the AESTHTANY wholesale enquiry form.</p>
  </div>`;

  try {
    await transporter.sendMail({
      from: from || `"AESTHTANY Enquiries" <${user}>`,
      to: to.join(", "),
      replyTo: p.email,
      subject: `[AESTHTANY] Wholesale enquiry — ${p.company}`,
      text,
      html,
    });
    return { sent: true, to };
  } catch (err) {
    console.error("Inquiry mail send failed:", err);
    return { sent: false, reason: "SMTP_SEND_FAILED", to };
  }
}
