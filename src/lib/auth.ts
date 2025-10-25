import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js";
import { client, db } from "./mongodb/client";
import { oneTap, admin, twoFactor } from "better-auth/plugins";
import { manager, staff, ac, admin as adminRole } from "./permissions";
import { requestPasswordReset } from '@/lib/auth-client';

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: client
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    async sendResetPassword({ user, url }) {
      // TODO: Implement email sending for password reset
      console.log(`Password reset link for ${user.email}: ${url}`)
    }
  },
  socialProviders: {
    google: {
      prompt: "select_account",
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      disableSignUp: true,
      mapProfileToUser: (profile) => {
        return {
          name: profile.name,
          image: profile.picture
        }
      }
    }
  },
  user: {
    additionalFields: {
      departmentId :{
        type: "string",
        required: false,
        input: false
      },
      phone: {
        type: "string",
        required: false,
        input: true
      }
    },
    
  },
  advanced: {
    cookiePrefix: "citfl_",
    crossSubDomainCookies: {
      enabled: false,
    }
  },
  plugins: [
    nextCookies(),
     oneTap(),
     admin({
      ac,
      roles: {
        admin: adminRole,
        manager,
        staff
      },
      adminRoles: ["admin"],
      defaultRole: "staff"
     }),
     twoFactor({
      otpOptions:{
        async sendOTP({ user, otp }) {
          // TODO: Implement OTP sending
          console.log(`OTP for ${user.email}: ${otp}`)
        }
      },
      skipVerificationOnEnable: true
     })
    ],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  onAPIError:{
    throw: true,
    errorURL: '/login'
  }
})
export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user