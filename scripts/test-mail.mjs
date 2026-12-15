/**
 * 邮件连通性自测：读取 WordPress 后台填的收件邮箱 + .env.local 的 SMTP 配置，发一封测试邮件。
 * 用法：cd frontend && node scripts/test-mail.mjs
 */
import mysql from "mysql2/promise";
import nodemailer from "nodemailer";
import fs from "node:fs";
import path from "node:path";

// 手动加载 .env.local（Next 之外独立运行）
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "furniture_user",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "FURNITURE",
});

try {
  const [rows] = await conn.execute(
    "SELECT option_value FROM wp_options WHERE option_name='aesthtany_inquiry_email' LIMIT 1",
  );
  const raw = rows[0]?.option_value || "";
  const to = raw.split(/[,，\n]/).map((s) => s.trim()).filter(Boolean);

  console.log("后台收件邮箱:", to.length ? to.join(", ") : "（未填写）");
  console.log("发信 SMTP_HOST:", process.env.SMTP_HOST || "（未配置）");
  console.log("发信 SMTP_USER:", process.env.SMTP_USER || "（未配置）");

  if (!to.length) {
    console.error("\n✗ 请先在 WordPress 后台 →「网站内容」→「询盘·收件邮箱」填写收件邮箱并保存。");
    process.exitCode = 1;
  } else if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.error("\n✗ 请先在 frontend/.env.local 填 SMTP_HOST / SMTP_USER / SMTP_PASS。");
    process.exitCode = 1;
  } else {
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"AESTHTANY Enquiries" <${process.env.SMTP_USER}>`,
      to: to.join(", "),
      subject: "[AESTHTANY] 邮件配置测试",
      text: "如果你收到这封邮件，说明询盘通知邮箱配置成功。",
      html: "<p>如果你收到这封邮件，说明询盘通知邮箱配置成功。</p>",
    });
    console.log("\n✓ 测试邮件已发出，请到收件箱（含垃圾箱）确认。");
  }
} catch (err) {
  console.error("\n✗ 发送失败:", err.message);
  process.exitCode = 1;
} finally {
  await conn.end();
}
