import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/lib/auth";

const setPasswordSchema = z.object({
  newPassword: z.string().min(8, "Mật khẩu mới phải có ít nhất 8 ký tự"),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = setPasswordSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.flatten().formErrors[0] || "Dữ liệu không hợp lệ",
          issues: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

  const headerList = await headers();
  const headerEntries = Object.fromEntries(headerList.entries());
    const response = (await auth.api.setPassword({
      body: { newPassword: parsed.data.newPassword },
      headers: headerEntries,
    })) as { status?: boolean; error?: { status?: number; message?: string } };

    if (!response?.status) {
      return NextResponse.json(
        {
          error: response?.error?.message || "Không thể thiết lập mật khẩu mới.",
        },
        { status: response?.error?.status || 400 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to set password", error);
    return NextResponse.json(
      { error: "Không thể thiết lập mật khẩu mới. Vui lòng thử lại." },
      { status: 500 },
    );
  }
}
