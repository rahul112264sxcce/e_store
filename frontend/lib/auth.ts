import CredentialsProvider from "next-auth/providers/credentials";

import { NextAuthOptions } from "next-auth";

import { JWT } from "next-auth/jwt";

import { getTokenExpiry, isTokenExpired } from "@/lib/token";

import GoogleProvider from "next-auth/providers/google";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type BackendAuthData = {
  access_token: string;
  refresh_token: string;
  user: {
    id: number;
    role: string;
    first_name: string;
    last_name?: string | null;
    email?: string;
    profile_image?: string | null;
  };
};

async function exchangeGoogleToken(idToken: string): Promise<BackendAuthData | null> {
  try {
    const response = await fetch(`${API_URL}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: idToken }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      return null;
    }

    return result.data as BackendAuthData;

  } catch (error) {
    console.error("GOOGLE AUTH ERROR", error);
    return null;
  }
}

function applyBackendAuthToToken(token: JWT, data: BackendAuthData): JWT {
  return {
    ...token,
    id: data.user.id.toString(),
    name: `${data.user.first_name ?? ""} ${data.user.last_name ?? ""}`.trim(),
    firstName: data.user.first_name,
    lastName: data.user.last_name ?? undefined,
    email: data.user.email ?? token.email,
    role: data.user.role,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    accessTokenExpires: getTokenExpiry(data.access_token),
    picture: data.user.profile_image ?? undefined,
    error: undefined,
  };
}
async function refreshAccessToken(token: JWT): Promise<JWT> {
  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refresh_token: token.refreshToken,
      }),
    });

    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error("RefreshAccessTokenError");
    }

   const accessToken = result.data.access_token as string;
    return {
      ...token,
      accessToken,
      refreshToken: (result.data.refresh_token as string) ?? token.refreshToken,
      accessTokenExpires: getTokenExpiry(accessToken),
      error: undefined,
    };
  } catch {
    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}


const authSecret =
  process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "your@example.com",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },
      async authorize(credentials) {
        try {
          const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials?.email,
              password: credentials?.password,
            }),
          });
          const result = await response.json();

          if (!response.ok || !result.success) {
            return null;
          }
          return {
            id: result.data.user.id.toString(),
            firstName: result.data.user.first_name,
            lastName: result.data.user.last_name,
            email: credentials?.email as string,
            image: result.data.user.profile_image ?? undefined,
            accessToken: result.data.access_token,
            refreshToken: result.data.refresh_token,
            role: result.data.user.role,
          };
        } catch (error) {
          console.error("AUTH ERROR", error);
          return null;
        }
      },
    }),
    GoogleProvider({
      clientId: process.env.OAUTH_GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.OAUTH_GOOGLE_CLIENT_SECRET as string,
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },

  secret: authSecret,
  callbacks: {
    async signIn({ account }) {
      if (account?.provider === "google") {
        return Boolean(account.id_token);
      }
      return true;
    },
    async jwt({ token, user, account, trigger, session }) {
      try {
        if (trigger === "update" && session) {
          const updatedImage = (session as { image?: string }).image;
          if (updatedImage) {
            token.picture = updatedImage;
          }
          return token;
        }

        if (account?.provider === "google" && account.id_token) {
          const backendAuth = await exchangeGoogleToken(account.id_token);
          if (!backendAuth) {
            return {
              ...token,
              error: "GoogleSignInError",
            };
          }
          return applyBackendAuthToToken(token, backendAuth);
        }
        if (user) {
          token.id = user.id;
          token.name =
            user.name ??
            `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
          token.firstName = user.firstName;
          token.lastName = user.lastName;
          token.picture = user.image ?? token.picture;
          token.accessToken = user.accessToken;
          token.refreshToken = user.refreshToken as string;
          token.role = user.role;
          token.accessTokenExpires = getTokenExpiry(user.accessToken);
          return token;
        }
        if (token.error === "GoogleSignInError") {
          return token;
        }
        if (!token.accessToken || !token.refreshToken) {
          return token;
        }

        if (!isTokenExpired(token.accessTokenExpires)) {
          return token;
        }
        return refreshAccessToken(token);
      } catch (error) {
        console.error("JWT CALLBACK ERROR", error);
        return {
          ...token,
          error: "JwtCallbackError",
        };
      }
    },

    async session({ session, token }) {
      try {
        if (session.user) {
          session.user.id = token.id as string;
          session.user.role = token.role as string;
          session.user.name =
            (token.name as string) ||
            `${token.firstName ?? ""} ${token.lastName ?? ""}`.trim();
          session.user.firstName = token.firstName as string | undefined;
          session.user.lastName = token.lastName as string | undefined;
          session.user.image = (token.picture as string | undefined) ?? session.user.image;
        }

        session.accessToken = token.accessToken as string;
        session.refreshToken = token.refreshToken as string;
        session.error = token.error as string | undefined;
        return session;
      } catch (error) {
        console.error("SESSION CALLBACK ERROR", error);
        session.error = "SessionCallbackError";
        return session;
      }
    },
  },
  pages: {
    signIn: "/auth/login",
  },
};


