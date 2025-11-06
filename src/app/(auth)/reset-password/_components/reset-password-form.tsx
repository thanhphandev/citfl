"use client"

import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, ArrowLeft, CheckCircle2, XCircle, Eye, EyeOff, Loader2, KeyRound } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { resetPasswordSchema, type ResetPasswordFormData } from "@/lib/validations/auth";
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { resetPassword } from '@/lib/auth/auth-client';

export default function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [isSuccess, setIsSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isValidToken, setIsValidToken] = useState<boolean | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });

    // Verify token on mount
    useEffect(() => {
        if (!token) {
            setIsValidToken(false);
            toast.error("Liên kết đặt lại mật khẩu không hợp lệ");
            return;
        }

        setIsValidToken(true);
    }, [token]);

    const onSubmit = async (data: ResetPasswordFormData) => {
        if (!token) {
            toast.error("Thiếu token đặt lại mật khẩu");
            return;
        }

        try {
            await resetPassword({
                token,
                newPassword: data.password,
            })
            toast.success("Mật khẩu của bạn đã được đặt lại thành công");
            setIsSuccess(true);
            setTimeout(() => {
                router.push('/login');
            }, 3000)

        } catch (error) {
            toast.error("Đã xảy ra lỗi. Vui lòng thử lại sau.");
            console.error("Reset password error:", error);
        }
    };
    if (isValidToken === null) {
        return (
            <Card className="border-2 shadow-xl">
                <CardContent className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-12 w-12 animate-spin text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">Đang xác thực liên kết...</p>
                </CardContent>
            </Card>
        );
    }

    // Invalid token state
    if (isValidToken === false) {
        return (
            <Card className="border-2 shadow-xl">
                <CardHeader className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-2xl text-destructive">
                        <XCircle className="h-6 w-6" />
                        Liên kết không hợp lệ
                    </CardTitle>
                    <CardDescription>
                        Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
                        <p className="text-sm text-red-700 dark:text-red-300">
                            Token đặt lại mật khẩu có thể đã hết hạn hoặc đã được sử dụng.
                            Vui lòng yêu cầu liên kết mới từ trang quên mật khẩu.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3">
                        <Button
                            type="button"
                            className="w-full"
                            onClick={() => router.push('/forgot-password')}
                        >
                            Yêu cầu liên kết mới
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => router.push('/login')}
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Quay lại đăng nhập
                        </Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-2 shadow-xl">
            <CardHeader className="space-y-1">
                <div className="flex items-center gap-2">
                    <CardTitle className="flex items-center gap-2 text-2xl">
                        <KeyRound className="h-6 w-6" />
                        Đặt lại mật khẩu
                    </CardTitle>
                </div>
                <CardDescription>
                    {isSuccess
                        ? "Mật khẩu của bạn đã được cập nhật thành công"
                        : "Tạo mật khẩu mới cho tài khoản của bạn"}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <AnimatePresence mode="wait">
                    {isSuccess ? (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="space-y-4"
                        >
                            {/* Success State */}
                            <div className="flex flex-col items-center gap-4 py-6">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 200,
                                        delay: 0.2,
                                    }}
                                    className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30"
                                >
                                    <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                                </motion.div>
                                <div className="space-y-2 text-center">
                                    <h3 className="text-lg font-semibold">Thành công!</h3>
                                    <p className="text-muted-foreground text-sm">
                                        Mật khẩu của bạn đã được đặt lại thành công.
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                        Bạn sẽ được chuyển hướng đến trang đăng nhập...
                                    </p>
                                </div>
                            </div>

                            <Button
                                type="button"
                                className="w-full"
                                onClick={() => router.push('/login')}
                            >
                                Đăng nhập ngay
                            </Button>
                        </motion.div>
                    ) : (
                        <motion.form
                            key="form"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-4"
                        >
                            
                            {/* New Password Field */}
                            <div className="space-y-2">
                                <Label htmlFor="password">
                                    Mật khẩu mới <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <Lock className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Nhập mật khẩu mới"
                                        className={cn(
                                            "pl-10 pr-10",
                                            errors.password && "border-destructive focus-visible:ring-destructive",
                                        )}
                                        disabled={isSubmitting}
                                        {...register("password")}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transform transition-colors"
                                        tabIndex={-1}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-destructive text-sm">{errors.password.message}</p>
                                )}
                            </div>

                            {/* Confirm Password Field */}
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">
                                    Xác nhận mật khẩu <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <Lock className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
                                    <Input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Nhập lại mật khẩu mới"
                                        className={cn(
                                            "pl-10 pr-10",
                                            errors.confirmPassword && "border-destructive focus-visible:ring-destructive",
                                        )}
                                        disabled={isSubmitting}
                                        {...register("confirmPassword")}
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transform transition-colors"
                                        tabIndex={-1}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="text-destructive text-sm">{errors.confirmPassword.message}</p>
                                )}
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="h-11 w-full gap-2"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Đang đặt lại mật khẩu...
                                    </>
                                ) : (
                                    <>
                                        <Lock className="h-4 w-4" />
                                        Đặt lại mật khẩu
                                    </>
                                )}
                            </Button>

                            {/* Back to Login Link */}
                            <div className="pt-2 text-center">
                                <Link
                                    href="/login"
                                    className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 text-sm transition-colors"
                                >
                                    <ArrowLeft className="h-3 w-3" />
                                    Quay lại đăng nhập
                                </Link>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>
            </CardContent>
        </Card>
    );
}
