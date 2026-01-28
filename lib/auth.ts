import { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectToDB } from "./db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
export const authOptions: NextAuthOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Either Email or Password is missing");
        }

        try {
          await connectToDB();
          const existingUser = await User.findOne({ email: credentials.email });
          if (!existingUser) {
            throw new Error("No User Found");
          }

          const isValid = await bcrypt.compare(
            credentials.password,
            existingUser.password,
          );

          if (!isValid) {
            throw new Error("inValid Password");
          }

          return {
            id: existingUser._id.toString(),
            email: existingUser.email,
          };
        } catch (error) {
          if (error instanceof Error) {
            throw new Error(`Error while registering User ${error.message}`);
          }
          throw new Error(`${error}`);
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        user.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};
