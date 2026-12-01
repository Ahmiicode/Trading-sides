import crypto from "crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function POST(req) {
  try {
    const { token } = await req.json();

    if (!token || typeof token !== "string") {
      return NextResponse.json(
        { error: "Invalid or missing verification token." },
        { status: 400 }
      );
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    await connectDB();
    const user = await User.findOne({
      verificationToken: hashedToken,
      $or: [
        { verificationTokenExpires: { $gt: new Date() } },
        { verificationTokenExpires: { $exists: false } },
        { verificationTokenExpires: null },
      ],
    });

    if (!user) {
      return NextResponse.json(
        { error: "Verification link is invalid or expired." },
        { status: 400 }
      );
    }

    user.isVerified = true;
    user.verificationToken = "";
    user.verificationTokenExpires = undefined;
    await user.save();

    return NextResponse.json(
      { message: "Email verified successfully! You can now log in." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Verify email error:", err);
    return NextResponse.json(
      { error: "Could not verify email." },
      { status: 500 }
    );
  }
}