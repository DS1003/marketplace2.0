import type { NextAuthConfig } from "next-auth"
import Google from "next-auth/providers/google"

const useSecureCookies = process.env.NODE_ENV === "production"
const cookiePrefix = useSecureCookies ? "__Secure-" : ""

export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || "moomel-marketplace-secret-2026-lux",
  cookies: {
    sessionToken: {
      name: `${cookiePrefix}marketplace.session-token`,
    },
  },
} satisfies NextAuthConfig

