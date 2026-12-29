import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

class EmailNotVerifiedError extends CredentialsSignin {
  code = "EMAIL_NOT_VERIFIED";
}

class LoginRestrictedError extends CredentialsSignin {
  code = "LOGIN_RESTRICTED";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          // Only what login needs, so the KYC photos aren't loaded
          select: {
            id: true,
            name: true,
            email: true,
            password: true,
            role: true,
            emailVerified: true,
            accountNumber: true,
            isRestricted: true,
            isSuspended: true,
            isLoginRestricted: true,
            balance: true,
          },
        });

        if (!user) return null;
        if (!user.emailVerified) {
          throw new EmailNotVerifiedError();
        }

        const passwordMatch = await bcrypt.compare(
          credentials.password as string,
          user.password,
        );

        if (!passwordMatch) return null;

        if (user.isLoginRestricted) {
          throw new LoginRestrictedError();
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          accountNumber: user.accountNumber,
          isRestricted: user.isRestricted,
          isSuspended: user.isSuspended,
          isLoginRestricted: user.isLoginRestricted,
          balance: user.balance,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 480,
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id ?? "";
        token.role = user.role;
        token.accountNumber = user.accountNumber;
        token.isRestricted = user.isRestricted;
        token.isSuspended = user.isSuspended;
        token.isLoginRestricted = user.isLoginRestricted;
        token.balance = user.balance;
      }
      if (trigger === "update" && session) {
        token.name = session.name ?? token.name;
        token.email = session.email ?? token.email;
        token.role = session.role ?? token.role;
        token.isRestricted = session.isRestricted ?? token.isRestricted;
        token.isSuspended = session.isSuspended ?? token.isSuspended;
        token.isLoginRestricted =
          session.isLoginRestricted ?? token.isLoginRestricted;
        token.balance = session.balance ?? token.balance;
      }

      // Re-validate flags against the DB on every token read,
      // so admin changes take effect without requiring re-login
      if (token.id) {
        const freshUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: {
            isRestricted: true,
            isSuspended: true,
            isLoginRestricted: true,
            balance: true,
          },
        });

        if (freshUser) {
          token.isRestricted = freshUser.isRestricted;
          token.isSuspended = freshUser.isSuspended;
          token.isLoginRestricted = freshUser.isLoginRestricted;
          token.balance = freshUser.balance;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.accountNumber = token.accountNumber;
        session.user.isRestricted = token.isRestricted;
        session.user.isSuspended = token.isSuspended;
        session.user.isLoginRestricted = token.isLoginRestricted;
        session.user.balance = token.balance;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
});
