import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req) {
  try {
    const body = await req.json();

    const cleanName = body?.name?.trim();
    const cleanEmail = body?.email?.trim().toLowerCase();
    const cleanPhone = body?.phone?.trim() || "Not provided";
    const cleanService = body?.service?.trim() || "General Inquiry";
    const cleanMessage = body?.message?.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return NextResponse.json(
        { error: "Please fill in Name, Email, and Message." },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || "smtp.hostinger.com",
      port: Number(process.env.EMAIL_PORT) || 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Trading Sides Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER || "support@tradingsides.com",
      replyTo: cleanEmail,
      subject: `New Inquiry: ${cleanService} — ${cleanName}`,
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0c0e13; color: #ffffff; padding: 24px; border-radius: 10px; max-width: 600px; margin: auto; border: 1px solid #f4c44e;">
          <h2 style="color: #f4c44e; margin-top: 0;">New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${cleanName}</p>
          <p><strong>Email:</strong> ${cleanEmail}</p>
          <p><strong>Phone:</strong> ${cleanPhone}</p>
          <p><strong>Interested In:</strong> ${cleanService}</p>
          <p><strong>Message:</strong></p>
          <div style="background-color: #181a20; padding: 14px; border-radius: 8px; line-height: 1.6; color: #e4e4e7;">
            ${cleanMessage.replace(/\n/g, "<br />")}
          </div>
        </div>
      `,
    });

    return NextResponse.json(
      { message: "Message sent successfully!" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Contact form email error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to send message." },
      { status: 500 }
    );
  }
}