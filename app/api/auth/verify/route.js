
import crypto from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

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
  try {
    const { searchParams, origin } = new URL(req.url);
    const token = searchParams.get("token");

    const result = await verifyToken(token);

    if (result.success) {
      return NextResponse.redirect(
        new URL("/login?verified=success", origin)
      );
    }

    return NextResponse.redirect(
      new URL("/login?verified=failed", origin)
    );
  } catch (error) {
    console.error("Email verification error:", error);

    return NextResponse.redirect(
      new URL("/login?verified=failed", req.url)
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
