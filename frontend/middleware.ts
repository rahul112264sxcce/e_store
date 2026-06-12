import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/auth/login",
  },
  callbacks: {
    authorized: ({ token, req }) => {
      const role = token?.role as string | undefined;
      const { pathname } = req.nextUrl;

      if (pathname.startsWith("/admin")) {
        return role === "admin" || role === "super_admin";
      }

      if (pathname.startsWith("/delivery")) {
        return role === "delivery_agent";
      }

      return false;
    },
  },
});

export const config = {
  matcher: ["/admin/:path*", "/delivery/:path*"],
};
