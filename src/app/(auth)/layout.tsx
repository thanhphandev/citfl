import { Metadata } from "next";
import AuthScreen from "./login/_components/auth-screen";

export const metadata: Metadata = {
  title: "Xác thực - CITFL KPI Management",
  description: "Đăng nhập hoặc đăng ký tài khoản CITFL KPI Management System",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-background to-indigo-50 dark:from-gray-900 dark:via-background dark:to-gray-900 p-4">
      <AuthScreen>{children}</AuthScreen>
    </div>
  );
}
