import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields, oneTapClient, adminClient, twoFactorClient } from "better-auth/client/plugins";
import type { auth } from "./auth";
import { ac, staff, manager, admin } from "./permissions";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [
    oneTapClient({
      cancelOnTapOutside: true,
      clientId: process.env.NEXT_PUBLIC_CLIENT_ID as string,
      context: "signin"
    }),
    inferAdditionalFields<typeof auth>(),
    adminClient({
            ac,
            roles:{
                staff,
                manager,
                admin
            }
        }),
    twoFactorClient()
  ]
})

export const {
  signIn,
  signUp,
  signOut,
  useSession,
  updateUser,
  changeEmail,
  changePassword,
  oneTap,
  requestPasswordReset,
  resetPassword,
  twoFactor
} = authClient
