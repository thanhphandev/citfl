"use client"

import { Home, LogOut, User as UserIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { signOut, useSession } from '@/lib/auth/auth-client';
import { Skeleton } from "@/components/ui/skeleton"
import type { User as AuthUser } from "@/lib/auth/auth"
import { toast } from "sonner"
import { ROLE_LABELS } from "@/constants/roles"

export function UserProfile() {
  const router = useRouter()
  const { isPending, data: user } = useSession();
  const handleLogout = async () => {
    const toastId = toast.loading("Đang đăng xuất...");

    try {
      await signOut();

      toast.success("Đăng xuất thành công!", { id: toastId });
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Đăng xuất thất bại. Vui lòng thử lại!", { id: toastId });
    }
  };

  if (isPending) {
    return (
      <div className="flex items-center gap-3 p-2">
        <Skeleton className="h-9 w-9 rounded-full" />
        <div className="hidden flex-col gap-1 md:flex">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    )
  }

  if (!user || !user.user) {
    return null
  }

  const authUser = user.user as AuthUser
  const name = authUser.name || "User"
  const email = authUser.email || ""
  const role =
    (authUser.role ? ROLE_LABELS[authUser.role] : undefined) ||
    authUser.role ||
    "staff"
  const avatarUrl = authUser.image || undefined

  // Lấy chữ cái đầu của tên để làm fallback cho Avatar
  const fallbackText = name.split(" ").pop()?.charAt(0).toUpperCase() || "U"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={"ghost"}
          className="hover:bg-accent flex h-auto w-full items-center justify-start gap-3 p-2 transition-colors"
        >
          {/* --- AVATAR --- */}
          <Avatar className="border-primary/20 h-9 w-9 border-2">
            <AvatarImage src={avatarUrl} alt={name} />
            <AvatarFallback>{fallbackText}</AvatarFallback>
          </Avatar>

          {/* --- TÊN VÀ VAI TRÒ (Ẩn trên màn hình nhỏ) --- */}
          <div className="hidden flex-col items-start gap-0.5 md:flex">
            <span className="text-sm leading-none font-semibold">{name}</span>
            <span className="text-muted-foreground text-xs leading-none">{role}</span>
          </div>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64" sideOffset={10}>
        {/* --- HEADER CỦA DROPDOWN --- */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3 p-2">
            <Avatar className="h-10 w-10">
              <AvatarImage src={avatarUrl} alt={name} />
              <AvatarFallback>{fallbackText}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col space-y-1">
              <p className="text-sm leading-none font-medium">{name}</p>
              <p className="text-muted-foreground text-xs leading-none">{email}</p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={() => router.push("/")}>
          <Home className="mr-2 h-4 w-4" />
          <span>Trang chủ</span>
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => router.push("/me")}>
          <UserIcon className="mr-2 h-4 w-4" />
          <span>Thông tin cá nhân</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Đăng xuất</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
