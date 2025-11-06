import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { MutablePermissions } from "./auth/permissions";
import connectDB from "./mongodb/db";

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
            error: result.error || "Permission check failed",
        };
    }
    return {
        success: result.success,
    }
};


export async function withPermission<T>(
  permissions: MutablePermissions,
  action: () => Promise<T>
): Promise<ActionResponse<T>> {
  try {
    const permissionCheck = await checkPermission(permissions);

    if (!permissionCheck.success) {
      return {
        success: false,
        error: permissionCheck.error || "You do not have permission to perform this action",
      };
    }

    await connectDB();

    const data = await action();

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Action error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unexpected error occurred",
    };
  }
}
