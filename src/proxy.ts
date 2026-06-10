import { withAuth } from "next-auth/middleware";

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const pathname = req.nextUrl.pathname;
      if (pathname.startsWith("/admin/login")) return true;
      return !!token;
    },
  },
});

export const config = {
  matcher: ["/admin/:path*"],
};

