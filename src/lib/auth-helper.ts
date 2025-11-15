import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { MutablePermissions } from "./auth/permissions";
import connectDB from "./mongodb/db";
import { ClientSafeError } from "./errors";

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
            error: result.error || "Bạn không có quyền thực hiện hành động này",
        };
    }
    return {
        success: result.success,
    }
};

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


export async function withPermission<T>(
  permissions: MutablePermissions,
  action: () => Promise<T>
): Promise<ActionResponse<T>> {
  // 5. Kiểm tra quyền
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


// export async function withAuth<T>(
//   action: (session: { user: NonNullable<typeof auth.$Infer.Session.user> }) => Promise<T>
// ): Promise<ActionResponse<T>> {
//   const session = await auth.api.getSession({ headers: await headers() });
//   if (!session?.user) {
//     return { success: false, error: "Yêu cầu đăng nhập" };
//   }
//   return safeAction(() => action({ user: session.user }));
// }