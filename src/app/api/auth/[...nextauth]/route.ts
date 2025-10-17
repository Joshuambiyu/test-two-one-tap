// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { OAuth2Client } from "google-auth-library";
import type { NextAuthOptions } from "next-auth";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const options: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "google-onetap", // provider id we will call from the client
      name: "Google One Tap",
      credentials: {
        id_token: { label: "ID Token", type: "text" },
      },
      async authorize(credentials, req) {
        const idToken = credentials?.id_token;
        if (!idToken) {
          throw new Error("No ID token provided");
        }

        // Verify the ID token with Google
        const ticket = await googleClient.verifyIdToken({
          idToken,
          audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        if (!payload) {
          throw new Error("Invalid ID token");
        }

        // Minimal user object returned to NextAuth
        const user = {
          id: payload.sub,
          name: payload.name,
          email: payload.email,
          picture: payload.picture,
        };

        // Return user object to sign in
        return user;
      },
    }),
  ],

  session: {
    strategy: "jwt", // keep it simple; serverless-friendly
  },

  callbacks: {
    async jwt({ token, user }) {
      // on first sign in, attach user info to token
      if (user) {
        // `user` may be AdapterUser | User depending on adapter; use narrow casts to avoid TS errors
        token.sub = (user as any).id ?? token.sub;
        token.name = (user as any).name ?? token.name;
        token.email = (user as any).email ?? token.email;
        token.picture = (user as any).picture ?? token.picture;
      }
      return token;
    },
    async session({ session, token }) {
      // pass token fields to client session
      if (token) {
        // Build a safe user object from the token and assign it to session.user
        const user = {
          name: (token.name as string) ?? null,
          email: (token.email as string) ?? null,
          image: (token.picture as string) ?? null,
          // include id as a non-standard field for client usage
          id: (token.sub as string) ?? null,
        } as any;

        session.user = user;
      }
      return session;
    },
  },

  pages: {
    // optional custom pages
  },

  secret: process.env.NEXTAUTH_SECRET,
};

export const authOptions = options;

const handler = NextAuth(options);
export { handler as GET, handler as POST };
