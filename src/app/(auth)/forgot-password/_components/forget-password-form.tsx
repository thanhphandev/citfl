"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { motion } from "framer-motion"
import { toast } from "sonner"
import {
    Mail,
    ArrowLeft,
    Send,
    Loader2,
    CheckCircle2,
    ShieldAlert,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
    forgotPasswordSchema,
    type ForgotPasswordFormData,
} from "@/lib/validations/auth"
import { requestPasswordReset } from "@/lib/auth-client"

export default function ForgetPasswordForm() {
    const router = useRouter()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [emailSent, setEmailSent] = useState<string | null>(null)

    const form = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: "" },
    })

    const sendResetEmail = async (email: string) => {
        setIsSubmitting(true)
        try {
            await requestPasswordReset({ email, redirectTo: "/reset-password" })
            setEmailSent(email)
            toast.success("Email đặt lại mật khẩu đã được gửi!")
        } catch (error) {
            toast.error("Không thể gửi email. Vui lòng thử lại sau.")
            console.error(error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const onSubmit = (data: ForgotPasswordFormData) => sendResetEmail(data.email)

    return (
        <Card className="border-2 shadow-xl">
            <CardHeader className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-2xl">
                    <ShieldAlert className="h-5 w-5" />
                    Quên mật khẩu
                </CardTitle>
                <CardDescription>
                    {emailSent
                        ? "Kiểm tra email của bạn để đặt lại mật khẩu"
                        : "Nhập email đã đăng ký để nhận link đặt lại mật khẩu"}
                </CardDescription>
            </CardHeader>

            <CardContent>
                {emailSent ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-6 text-center"
                    >
                        <div className="flex flex-col items-center gap-4 py-6">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                                <CheckCircle2 className="h-8 w-8 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">Email đã được gửi!</h3>
                                <p className="text-sm text-muted-foreground">
                                    Vui lòng kiểm tra hộp thư đến hoặc thư rác của bạn:
                                </p>
                                <p className="text-sm font-medium text-foreground">{emailSent}</p>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => sendResetEmail(emailSent)}
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Đang gửi lại...
                                </>
                            ) : (
                                <>
                                    <Send className="mr-2 h-4 w-4" /> Gửi lại email
                                </>
                            )}
                        </Button>
                    </motion.div>
                ) : (
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email">
                                Email <span className="text-destructive">*</span>
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="example@agu.edu.vn"
                                    className={cn(
                                        "pl-10",
                                        form.formState.errors.email &&
                                        "border-destructive focus-visible:ring-destructive"
                                    )}
                                    disabled={isSubmitting}
                                    {...form.register("email")}
                                />
                            </div>
                            {form.formState.errors.email && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.email.message}
                                </p>
                            )}
                        </div>

                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
                            <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                Lưu ý:
                            </p>
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                Link đặt lại mật khẩu có hiệu lực trong 1 giờ. Kiểm tra cả hộp thư spam nếu không thấy email.
                            </p>
                        </div>

                        <Button
                            type="submit"
                            className="h-11 w-full gap-2"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" /> Đang gửi...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4" /> Gửi link đặt lại mật khẩu
                                </>
                            )}
                        </Button>

                        <div className="pt-2 text-center">
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
                            >
                                <ArrowLeft className="h-3 w-3" /> Quay lại đăng nhập
                            </Link>
                        </div>
                    </form>
                )}
            </CardContent>
        </Card>
    )
}
