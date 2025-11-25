"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import Image from "next/image";
import { useSession } from "@/lib/auth/auth-client";

export function Navbar() {
  const { data: session } = useSession();
  return (
    <motion.nav
      className="border-border/40 bg-background/80 supports-[backdrop-filter]:bg-background/60 fixed top-0 right-0 left-0 z-50 border-b backdrop-blur-xl"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="p-4">
          <div className="inline-flex items-center gap-3">
            <motion.div
              className="flex h-14 w-14 items-center justify-center rounded-xl shadow-lg"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Image src="/logo.png" alt="Logo" width={56} height={56} className="object-contain" />
            </motion.div>
            <div className="text-left">
              <h1 className="from-primary bg-gradient-to-r to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
                CITFL KPI
              </h1>
              <p className="text-muted-foreground/95 text-sm">Hệ thống quản lý KPI</p>
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {!session?.user ? (
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/login">Đăng nhập</Link>
            </Button>
          ) : (
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/dashboard">Bảng điều khiển</Link>
            </Button>
          )
          }
          <Button asChild className="shadow-primary/20 shadow-lg">
            <Link href="/dashboard">
              Dùng thử <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
