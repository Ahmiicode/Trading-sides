
import crypto from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

const getBaseUrl = () => {
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.NODE_ENV === "production"
      ? "https://tradingsides.com"
      : "http://localhost:3000")
  ).replace(/\/$/, "");
};

async function verifyToken(token) {
  if (!token || typeof token !== "string") {
    return { success: false, error: "Invalid verification token." };
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  await connectDB();

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: new Date() },
  });

  if (!user) {
    return {
      success: false,
      error: "Verification link is invalid or expired.",
    };
  }

  user.isVerified = true;
  user.verificationToken = "";
  user.verificationTokenExpires = null;

  await user.save();

  return { success: true };
}

// Email link verification (GET)
export async function GET(req) {
  const baseUrl = getBaseUrl();

  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    const result = await verifyToken(token);

    const redirectUrl = result.success
      ? `${baseUrl}/login?verified=success`
      : `${baseUrl}/login?verified=failed`;

    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("Email verification error:", error);

    return NextResponse.redirect(
      `${baseUrl}/login?verified=failed`
    );
  }
}

// POST verification (backward compatibility)
export async function POST(req) {
  try {
    const { token } = await req.json();

    const result = await verifyToken(token);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Email verified successfully! You can now log in." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Email verification error:", error);

    return NextResponse.json(
      { error: "Could not verify email." },
      { status: 500 }
    );
  }
}
