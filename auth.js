import { MongoDBAdapter } from "@auth/mongodb-adapter";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import mongoClientPromise from "./database/mongoClientPromise";
import { userModel } from "./models/user-model";

async function refreshAccessToken(token) {
  try {
    if (token.provider === "google") {
      const url =
        "https://oauth2.googleapis.com/token?" +
        new URLSearchParams({
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          grant_type: "refresh_token",
          refresh_token: token.refreshToken,
        });

      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        method: "POST",
      });

      const refreshedTokens = await response.json();

      if (!response.ok) {
        throw refreshedTokens;
      }

      return {
        ...token,
        accessToken: refreshedTokens.access_token,
        accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
        refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
      };
    } else if (token.provider === "credentials") {
      const newAccessToken = crypto.randomBytes(32).toString("hex");

      return {
        ...token,
        accessToken: newAccessToken,
        accessTokenExpires: Date.now() + 60 * 60 * 1000,
        refreshToken: token.refreshToken,
      };
    }

    return token;
  } catch (error) {
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  adapter: MongoDBAdapter(mongoClientPromise, {
    databaseName: process.env.ENVIRONMENT,
  }),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("MISSING_CREDENTIALS");
          }

          const user = await userModel.findOne({ email: credentials.email });

          if (!user) {
            throw new Error("USER_NOT_FOUND");
          }

          if (!user.password) {
            throw new Error("GOOGLE_ACCOUNT");
          }

          const isValidPassword = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isValidPassword) {
            throw new Error("INVALID_PASSWORD");
          }

          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
          };
        } catch (error) {
          throw error;
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (account && user) {
        return {
          accessToken:
            account?.provider === "google"
              ? account.access_token
              : crypto.randomBytes(32).toString("hex"),
          accessTokenExpires:
            Date.now() +
            (account?.provider === "google"
              ? account.expires_in * 1000
              : 60 * 60 * 1000),
          refreshToken:
            account?.provider === "google"
              ? account.refresh_token
              : crypto.randomBytes(32).toString("hex"),
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            image: account?.provider === "google" ? user.image : null,
          },
          provider: account.provider,
        };
      }

      if (Date.now() < token?.accessTokenExpires) {
        return token;
      }

      return refreshAccessToken(token);
    },

    async session({ session, token }) {
      session.user = {
        id: token.user?.id,
        email: token.user?.email,
        name: token.user?.name,
        image: token.user?.image,
      };

      if (token.error) {
        session.error = token.error;
      }

      return session;
    },
  },
});
