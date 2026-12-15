import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import { sendInquiryMail } from "@/lib/mail";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const company = (body.company || "").trim();
  const email = (body.email || "").trim();
  const country = (body.country || "").trim();

  // 服务端校验：必填 + 邮箱格式（不信任前端）
  if (!name || !company || !email || !country) {
    return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please enter a valid business email." }, { status: 400 });
  }

  // 数据库凭据全部走环境变量；本地开发可用 .env.local 里的默认值。
  // 线上在主机面板（或 .env.local）配置真实的 DB_* 即可，源码里不写死密码。
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "furniture_user",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "FURNITURE",
  });

  try {
    const payload = {
      name,
      company,
      email,
      country,
      businessType: (body.businessType || "").slice(0, 60),
      products: (body.products || "").slice(0, 500),
      notes: (body.notes || "").slice(0, 1000),
    };
    await conn.execute(
      `INSERT INTO wp_inquiries (name, company, email, country, business_type, products, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.name.slice(0, 100),
        payload.company.slice(0, 150),
        payload.email.slice(0, 150),
        payload.country.slice(0, 100),
        payload.businessType,
        payload.products,
        payload.notes,
      ],
    );

    // 通知邮件：失败不影响询盘已成功落库（前台照常返回成功）
    let mailSent = false;
    try {
      mailSent = (await sendInquiryMail(conn, payload)).sent;
    } catch (err) {
      console.error("Inquiry mail step skipped:", err);
    }
    return NextResponse.json({
      message: "Thanks — your enquiry has been received. Our team will reply within 2–3 working days.",
      mailSent,
    });
  } catch (err) {
    console.error("Inquiry insert failed:", err);
    return NextResponse.json({ error: "Could not save your enquiry. Please try again." }, { status: 500 });
  } finally {
    await conn.end();
  }
}
