/**
 * Authentication Helpers
 * Provides security wrappers for Server Actions
 */

import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { MutablePermissions } from "./auth/permissions";
import connectDB from "./mongodb/db";
import { ClientSafeError } from "./errors";

// ============================================================================
// TYPES
// ============================================================================

/** Standard response type for all Server Actions */
export type ActionResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
};

type PermissionCheck = {
  success: boolean;
  error?: string;
};

export const checkPermission = async (
  permissions: MutablePermissions,
): Promise<PermissionCheck> => {
  const result = await auth.api.userHasPermission({
    body: {
      permissions
    },
    headers: await headers()
  });
  if (!result.success) {
    return {
      success: false,
      error: (result.error as unknown as { message?: string })?.message || "Bạn không có quyền thực hiện hành động này",
    };
  }
  return {
    success: result.success,
  }
};

// ============================================================================
// SECURITY WRAPPERS
// ============================================================================

/**
 * Wraps an action with DB connection and error handling
 * Automatically converts ClientSafeError messages to user-friendly errors
 */
async function safeAction<T>(
  action: () => Promise<T>
): Promise<ActionResponse<T>> {
  try {
    await connectDB();
    const data = await action();
    return { success: true, data };
  } catch (error) {
    console.error("Action error:", error);

    let errorMessage = "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau.";

    if (error instanceof ClientSafeError) {
      errorMessage = error.message;
    }

    return { success: false, error: errorMessage };
  }
}

/**
 * Wraps an action with permission check, DB connection, and error handling
 * Use this for all protected Server Actions
 * 
 * @example
 * export async function deleteUser(id: string) {
 *   return withPermission({ user: ["delete"] }, async () => {
 *     // Your action logic here
 *   });
 * }
 */
export async function withPermission<T>(
  permissions: MutablePermissions,
  action: () => Promise<T>
): Promise<ActionResponse<T>> {
  const result = await auth.api.userHasPermission({
    body: { permissions },
    headers: await headers(),
  });

  if (!result.success) {
    return {
      success: false,
      error: "Bạn không có quyền thực hiện hành động này",
    };
  }

  return safeAction(action);
}

/**
 * Wraps an action requiring only authentication (no specific permissions)
 * Use for actions any authenticated user can perform
 * 
 * @example
 * export async function updateProfile(data: ProfileData) {
 *   return withAuth(async (session) => {
 *     // Can access session.user here
 *   });
 * }
 */
export async function withAuth<T>(
  action: (session: { user: NonNullable<typeof auth.$Infer.Session.user> }) => Promise<T>
): Promise<ActionResponse<T>> {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return { success: false, error: "Yêu cầu đăng nhập" };
  }

  return safeAction(() => action({ user: session.user }));
}