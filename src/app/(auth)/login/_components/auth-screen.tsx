'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import React from 'react'
import Image from 'next/image'

const AuthScreen = ({ children }: { children: React.ReactNode }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
        >
            {/* Logo & Title */}
            <motion.div
                className="text-center mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                <div className="inline-flex items-center gap-3 mb-4">
                    <motion.div
                        className="w-14 h-14 rounded-xl flex items-center justify-center shadow-lg"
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
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                            CITFL KPI
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Hệ thống quản lý KPI
                        </p>
                    </div>
                </div>
                <p className="text-muted-foreground">
                    Chào mừng trở lại! Đăng nhập để tiếp tục
                </p>
            </motion.div>
            {children}
            <motion.div
                className="mt-8 text-center text-xs text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
            >
                <p>© {new Date().getFullYear()} Hệ thống quản lý KPI CITFL. All rights reserved.</p>
                <div className="flex items-center justify-center gap-4 mt-2">
                    <Link href="/terms" className="hover:text-primary transition-colors">
                        Điều khoản
                    </Link>
                    <span>•</span>
                    <Link href="/privacy" className="hover:text-primary transition-colors">
                        Bảo mật
                    </Link>
                    <span>•</span>
                    <Link href="/help" className="hover:text-primary transition-colors">
                        Trợ giúp
                    </Link>
                </div>
            </motion.div>
        </motion.div>
    )
}

export default AuthScreen