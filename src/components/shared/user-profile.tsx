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
import { signOut } from '@/lib/auth/auth-client';
import type { User as AuthUser } from "@/lib/auth/auth"
import { toast } from "sonner"

interface UserProfileProps {
  name: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

/**
 * Client component for user profile dropdown
 * Receives user data from server component for security
 */
export function UserProfile({ name, email, role, avatarUrl }: UserProfileProps) {
  const router = useRouter()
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

  // Lấy chữ cái đầu của tên để làm fallback cho Avatar
  const fallbackText = name?.split(" ").pop()?.charAt(0).toUpperCase() || "U"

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
