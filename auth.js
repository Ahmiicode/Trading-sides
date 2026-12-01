
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import connectDB from "@/lib/db";
import User from "@/models/User";

import {
  generateVerificationToken,
  sendVerificationEmail,
} from "@/lib/sendVerificationEmail";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),

    Credentials({
      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password || "";

        if (!email || !password) return null;

        await connectDB();

        const user = await User.findOne({ email }).select("+password");

        if (!user || !user.password) return null;

        const isMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!isMatch) return null;

        if (!user.isVerified) {
          const {
            hashedToken,
            expires,
            rawToken,
          } = generateVerificationToken();

          user.verificationToken = hashedToken;
          user.verificationTokenExpires = expires;

          await user.save();

          await sendVerificationEmail({
            toEmail: user.email,
            name: user.name,
            rawToken,
          });

          throw new Error("VERIFICATION_EMAIL_SENT");
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.email) {
        await connectDB();

        const email = user.email.trim().toLowerCase();

        const existingUser = await User.findOne({ email });

        if (!existingUser) {
          await User.create({
            name: user.name || email.split("@")[0],
            email,
            image: user.image || "",
            isVerified: true,
          });
        } else if (!existingUser.isVerified) {
          existingUser.isVerified = true;
          existingUser.verificationToken = "";
          existingUser.verificationTokenExpires = null;

          await existingUser.save();
        }
      }

      return true;
    },

    async session({ session }) {
      if (session?.user?.email) {
        await connectDB();

        const dbUser = await User.findOne({
          email: session.user.email.trim().toLowerCase(),
        });

        if (dbUser) {
          session.user.id = dbUser._id.toString();
        }
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
  },
});
