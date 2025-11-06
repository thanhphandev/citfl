'use client'

import React, { useEffect, useState } from 'react'
import {
    Mail,
    Lock,
    LogIn,
    Eye,
    EyeOff,
    AlertCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { loginSchema, type LoginFormData } from "@/lib/validations/auth"
import { cn } from "@/lib/utils"
import Image from "next/image"
import { signIn } from "@/lib/auth/auth-client"
import { Spinner } from "@/components/ui/spinner"
import { useRouter, useSearchParams } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import Link from 'next/link'

const LoginForm = () => {
    const router = useRouter()
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isGoogleLoading, setIsGoogleLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const searchParams = useSearchParams();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
        mode: "onBlur",
    })

    const getSafeRedirect = (raw: string | null): string => {
        if (!raw) return "/dashboard";
        try {
            const url = new URL(raw, window.location.origin);
            const path = `${url.pathname}${url.search}${url.hash}`;
            if (path.startsWith("/")) return path;
        } catch {
            // raw might be a relative path like "/x" (valid) or something malformed
            if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
        }
        return "/dashboard";
    }

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true)
        setError(null)
        try {
            const result = await signIn.email({
                email: data.email,
                password: data.password,
            })

            if (result.error) {
                if (result.error.code === "INVALID_EMAIL_OR_PASSWORD") {
                    setError("Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.");
                } else {
                    setError(result.error.message || "Đăng nhập thất bại. Vui lòng thử lại.")
                }
                return;
            }
            const callbackUrl = getSafeRedirect(searchParams.get('redirect_url'));
            router.replace(callbackUrl)
        } catch (error) {
            console.error("Login error:", error)
            setError("Có lỗi xảy ra. Vui lòng thử lại.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true)
        setError(null)
        try {
            const path = getSafeRedirect(searchParams.get('redirect_url'))
            const callbackURL = new URL(path, window.location.origin).toString()
            await signIn.social({
                provider: "google",
                callbackURL,
            })
        } catch (error) {
            console.error("Google login error:", error)
            setError("Đăng nhập Google thất bại. Vui lòng thử lại.")
            setIsGoogleLoading(false)
        }
    }

    useEffect(() => {
        const error = searchParams.get('error');
        if (error) {
            let errorMessage = "Đã xảy ra lỗi không xác định";

            if (error === 'signup_disabled') {
                errorMessage = "Chỉ hỗ trợ tài khoản được cấp phép. Vui lòng sử dụng email thuộc hệ thống.";
            } else if (error === 'please_restart_the_process') {
                errorMessage = "Vui lòng khởi động lại quá trình đăng nhập.";
            } else if (error === 'banned') {
                errorMessage = "Tài khoản của bạn đã bị cấm truy cập! Vui lòng liên hệ quản trị viên.";
            }
            setError(errorMessage);
            router.replace('/login', { scroll: false });
        }
    }, [searchParams, router]);


    return (
        <Card className="border-2 shadow-xl">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl flex items-center gap-2">
                    <LogIn className="w-5 h-5" />
                    Đăng nhập
                </CardTitle>
                <CardDescription>
                    Sử dụng email AGU hoặc tài khoản Google để đăng nhập
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Error Alert */}
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-start gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                        <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                        <p>{error}</p>
                    </motion.div>
                )}

                {/* Google AGU Login Button */}
                <Button
                    type="button"
                    variant="outline"
                    className="w-full gap-2 h-11"
                    onClick={handleGoogleLogin}
                    disabled={isGoogleLoading || isLoading}
                >
                    {isGoogleLoading ? (
                        <>
                            <Spinner />
                            <span>Đang đăng nhập với Google...</span>
                        </>
                    ) : (
                        <>
                            <Image src="/google-icon.png" alt="Google Logo" width={18} height={18} />
                            <span>Đăng nhập với Google</span>
                        </>
                    )}
                </Button>

                {/* Divider */}
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                            Hoặc tiếp tục với
                        </span>
                    </div>
                </div>

                {/* Email/Password Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Email */}
                    <div className="space-y-2">
                        <Label htmlFor="email">
                            Email <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                id="email"
                                type="email"
                                placeholder="example@agu.edu.vn"
                                className={cn(
                                    "pl-10",
                                    errors.email && "border-destructive focus-visible:ring-destructive"
                                )}
                                disabled={isLoading || isGoogleLoading}
                                {...register("email")}
                            />
                        </div>
                        {errors.email && (
                            <p className="text-sm text-destructive">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <Label htmlFor="password">
                            Mật khẩu <span className="text-destructive">*</span>
                        </Label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                className={cn(
                                    "pl-10 pr-10",
                                    errors.password && "border-destructive focus-visible:ring-destructive"
                                )}
                                disabled={isLoading || isGoogleLoading}
                                {...register("password")}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                tabIndex={-1}
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-sm text-destructive">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    {/* Forgot Password */}
                    <div className="flex items-center justify-end">
                        <Link
                            href="/forgot-password"
                            className="text-sm text-primary hover:underline font-medium"
                        >
                            Quên mật khẩu?
                        </Link>
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        className="w-full gap-2 h-11"
                        disabled={isLoading || isGoogleLoading}
                    >
                        {isLoading ? (
                            <>
                                <Spinner />
                                Đang đăng nhập...
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4" />
                                Đăng nhập
                            </>
                        )}
                    </Button>
                </form>

                <Separator />

                {/* Register Info */}
                <p className="text-sm text-center text-muted-foreground">
                    Chưa có tài khoản?{" "}
                    <span className="text-primary font-semibold">
                        Vui lòng liên hệ quản trị viên
                    </span>
                </p>
            </CardContent>
        </Card>
    )
}

export default LoginForm