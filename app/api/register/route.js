
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dns from "dns/promises";
import connectDB from "@/lib/db";
import User from "@/models/User";

import {
  generateVerificationToken,
  sendVerificationEmail,
} from "@/lib/sendVerificationEmail";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const BLOCKED_DOMAINS = new Set([
  "test.com",
  "example.com",
  "fake.com",
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
]);

async function hasValidMailServer(email) {
  const domain = email.split("@")[1]?.toLowerCase();

  if (!domain || BLOCKED_DOMAINS.has(domain)) return false;

  try {
    const mxRecords = await dns.resolveMx(domain);
    return mxRecords.length > 0;
  } catch {
    return false;
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password || "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email and password are required." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (!(await hasValidMailServer(email))) {
      return NextResponse.json(
        { error: "This email domain cannot receive emails." },
        { status: 400 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { rawToken, hashedToken, expires } =
      generateVerificationToken();

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      isVerified: false,
      verificationToken: hashedToken,
      verificationTokenExpires: expires,
    });

    try {
      await sendVerificationEmail({
        toEmail: email,
        name,
        rawToken,
      });
    } catch (emailError) {
      await User.deleteOne({ _id: newUser._id });

      console.error("Verification email error:", emailError);

      return NextResponse.json(
        { error: "Verification email could not be sent. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Account created! Please verify your email before login.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);

    return NextResponse.json(
      { error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
