"use client";

import Link from "next/link";
import { Github, Twitter, Linkedin, Mail } from "lucide-react";
import Image from "next/image";
import { motion } from "framer-motion";

const footerLinks = {
  product: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Quản lý KPI", href: "/dashboard" },
    { label: "Báo cáo", href: "/dashboard" },
    { label: "Phân tích", href: "/dashboard" },
  ],
  support: [
    { label: "Tài liệu", href: "#" },
    { label: "Hướng dẫn", href: "#" },
    { label: "API Reference", href: "#" },
    { label: "Liên hệ", href: "#" },
  ],
  company: [
    { label: "Về chúng tôi", href: "#" },
    { label: "Blog", href: "#" },
  ],
  legal: [
    { label: "Điều khoản", href: "#" },
    { label: "Chính sách", href: "#" },
    { label: "Bảo mật", href: "#" },
    { label: "Cookie Policy", href: "#" },
  ],
};

const socialLinks = [
  { icon: Github, href: "#", label: "GitHub" },
  { icon: Twitter, href: "#", label: "Twitter" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
  { icon: Mail, href: "#", label: "Email" },
];

export function Footer() {
  return (
    <footer className="border-border/50 bg-muted/30 relative border-t px-4 py-12 sm:px-6 lg:px-8">
      {/* Background Gradient */}
      <div className="via-primary/5 absolute inset-0 -z-10 bg-gradient-to-b from-transparent to-transparent" />

      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-5">
          {/* Brand Section */}
          <div className="lg:col-span-2">
            <Link href="/" className="mb-4 flex items-center gap-2">
              <div className="inline-flex items-center gap-3">
                <motion.div
                  className="flex h-14 w-14 items-center justify-center rounded-xl shadow-lg"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Image
                    src="/logo.png"
                    alt="Logo"
                    width={56}
                    height={56}
                    className="object-contain"
                  />
                </motion.div>
                <div className="text-left">
                  <h1 className="from-primary bg-gradient-to-r to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
                    CITFL KPI
                  </h1>
                  <p className="text-muted-foreground text-sm">Hệ thống quản lý KPI</p>
                </div>
              </div>
            </Link>
            <p className="text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed">
              Hệ thống quản lý KPI chuyên nghiệp, hiện đại và toàn diện cho CITFL. Nâng cao hiệu
              suất làm việc với công nghệ tiên tiến.
            </p>

            {/* Social Links */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <Link
                  key={social.label}
                  href={social.href}
                  className="border-border/50 bg-background hover:border-primary/50 hover:bg-primary/5 flex h-9 w-9 items-center justify-center rounded-lg border transition-all hover:shadow-lg"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Links Sections */}
          <div>
            <h4 className="mb-4 text-sm font-semibold">Sản phẩm</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Hỗ trợ</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold">Pháp lý</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-border/50 mt-12 flex flex-col items-center justify-between gap-4 border-t pt-8 sm:flex-row">
          <p className="text-muted-foreground text-center text-sm sm:text-left">
            &copy; {new Date().getFullYear()} CITFL Management. All rights reserved.
          </p>
          <div className="text-muted-foreground flex items-center gap-4 text-xs">
            <span>Made with ❤️ by CITFL Team</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
