'use client'

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { useRouter, useSearchParams } from 'next/navigation'
import { Loader2, ShieldCheck, Mail, ArrowLeft, CheckCircle2, Clock } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import Link from 'next/link'

// Schema cho mã OTP
const verifyCodeSchema = z.object({
    code: z.string().length(6, "Mã phải có đúng 6 chữ số"),
    trustDevice: z.boolean(),
})
type VerifyCodeValues = z.infer<typeof verifyCodeSchema>

// Helper function để extract error message
function extractErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message
    if (typeof err === 'string') return err
    return 'Đã xảy ra lỗi'
}



export default function VerifyTwoFactorPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isSendingOtp, setIsSendingOtp] = useState(true)
    const [countdown, setCountdown] = useState(60)
    const [canResend, setCanResend] = useState(false)
    const [otpValue, setOtpValue] = useState("")

    const form = useForm<VerifyCodeValues>({
        resolver: zodResolver(verifyCodeSchema),
        defaultValues: { code: "", trustDevice: false },
    })

    // Countdown timer cho resend
    useEffect(() => {
        if (countdown > 0 && !canResend) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
            return () => clearTimeout(timer)
        } else if (countdown === 0) {
            setCanResend(true)
        }
    }, [countdown, canResend])

    // Tự động gửi Email OTP khi trang được tải
    useEffect(() => {
        const sendEmailOtp = async () => {
            setIsSendingOtp(true)
            const toastId = toast.loading("Đang gửi mã OTP qua email...")
            try {
                const { error } = await authClient.twoFactor.sendOtp()
                if (error) throw error
                toast.success("Đã gửi mã xác thực. Vui lòng kiểm tra email.", { id: toastId })
            } catch (err) {
                toast.error(extractErrorMessage(err), { id: toastId })
            } finally {
                setIsSendingOtp(false)
            }
        }
        
        sendEmailOtp()
    }, [])

    // Gửi lại mã OTP
    const handleResendOtp = async () => {
        setIsSendingOtp(true)
        setCanResend(false)
        setCountdown(60)
        const toastId = toast.loading("Đang gửi lại mã OTP...")
        try {
            const { error } = await authClient.twoFactor.sendOtp()
            if (error) throw error
            toast.success("Đã gửi lại mã xác thực.", { id: toastId })
        } catch (err) {
            toast.error(extractErrorMessage(err), { id: toastId })
            setCanResend(true)
        } finally {
            setIsSendingOtp(false)
        }
    }

    // Auto-submit khi OTP đủ 6 số
    useEffect(() => {
        if (otpValue.length === 6 && !isSubmitting) {
            const submitForm = async () => {
                await onSubmit({ code: otpValue, trustDevice: form.getValues("trustDevice") })
            }
            submitForm()
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [otpValue])

    // Xác thực mã OTP
    const onSubmit = async (data: VerifyCodeValues) => {
        setIsSubmitting(true)
        const toastId = toast.loading("Đang xác thực mã...")
        
        try {
            const { error } = await authClient.twoFactor.verifyOtp({
                code: data.code
            })

            if (error) throw error
            
            toast.success("Xác thực thành công! Đang đăng nhập...", { id: toastId })
            
            // Lấy redirect URL từ query params hoặc default về dashboard
            const redirectTo = searchParams.get('callbackUrl') || '/dashboard'
            router.push(redirectTo)
        } catch (err) {
            toast.error("Mã không hợp lệ hoặc đã hết hạn.", { id: toastId })
            setOtpValue("") // Reset OTP input
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Card className="border-2 shadow-xl">
            <CardHeader className="space-y-1">
                <div className="flex items-center gap-2">
                    <Link
                        href="/login"
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                        <ShieldCheck className="h-6 w-6" />
                        Xác thực hai yếu tố
                    </CardTitle>
                </div>
                <CardDescription>
                    Nhập mã 6 chữ số được gửi đến email của bạn
                </CardDescription>
            </CardHeader>
            
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    {/* Email sent indicator */}
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30"
                    >
                        <div className="flex gap-3">
                            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
                            <div className="space-y-1">
                                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                    Email đã được gửi
                                </p>
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    Vui lòng kiểm tra hộp thư đến hoặc thư spam. Mã có hiệu lực trong 10 phút.
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    {/* OTP Input */}
                    <div className="space-y-4">
                        <Label htmlFor="otp" className="text-center block">
                            Mã xác thực <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex justify-center">
                            <InputOTP
                                maxLength={6}
                                value={otpValue}
                                onChange={(value) => setOtpValue(value)}
                                disabled={isSubmitting || isSendingOtp}
                            >
                                <InputOTPGroup>
                                    <InputOTPSlot index={0} />
                                    <InputOTPSlot index={1} />
                                    <InputOTPSlot index={2} />
                                    <InputOTPSlot index={3} />
                                    <InputOTPSlot index={4} />
                                    <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>
                        {form.formState.errors.code && (
                            <p className="text-destructive text-center text-sm">
                                {form.formState.errors.code.message}
                            </p>
                        )}
                        
                        {/* OTP value display (for debugging, remove in production) */}
                        {otpValue && (
                            <p className="text-muted-foreground text-center text-xs">
                                Mã đã nhập: {otpValue}
                            </p>
                        )}
                    </div>

                    {/* Trust Device Checkbox */}
                    <div className="flex items-start space-x-3 rounded-lg border p-4">
                        <Checkbox
                            id="trustDevice"
                            checked={form.watch("trustDevice")}
                            onCheckedChange={(checked) => 
                                form.setValue("trustDevice", checked as boolean)
                            }
                            disabled={isSubmitting}
                        />
                        <div className="flex-1 space-y-1">
                            <Label 
                                htmlFor="trustDevice" 
                                className="text-sm font-medium cursor-pointer"
                            >
                                Tin cậy thiết bị này
                            </Label>
                            <p className="text-muted-foreground text-xs">
                                Không yêu cầu xác thực 2FA trong vòng 30 ngày trên thiết bị này
                            </p>
                        </div>
                    </div>

                    {/* Resend OTP */}
                    <div className="space-y-3">
                        <div className="text-center">
                            <p className="text-muted-foreground text-sm">
                                Không nhận được mã?
                            </p>
                        </div>
                        
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={handleResendOtp}
                            disabled={!canResend || isSendingOtp || isSubmitting}
                        >
                            {isSendingOtp ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Đang gửi lại...
                                </>
                            ) : canResend ? (
                                <>
                                    <Mail className="mr-2 h-4 w-4" />
                                    Gửi lại mã
                                </>
                            ) : (
                                <>
                                    <Clock className="mr-2 h-4 w-4" />
                                    Gửi lại sau {countdown}s
                                </>
                            )}
                        </Button>
                    </div>

                    {/* Submit Button */}
                    <Button 
                        type="submit" 
                        className="h-11 w-full gap-2" 
                        disabled={isSubmitting || isSendingOtp || otpValue.length !== 6}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Đang xác thực...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="h-4 w-4" />
                                Xác thực và đăng nhập
                            </>
                        )}
                    </Button>

                    {/* Back to Login */}
                    <div className="pt-2 text-center">
                        <Link
                            href="/login"
                            className="text-muted-foreground hover:text-primary inline-flex items-center gap-1 text-sm transition-colors"
                        >
                            <ArrowLeft className="h-3 w-3" />
                            Quay lại đăng nhập
                        </Link>
                    </div>
                </CardContent>
            </form>
        </Card>
    )
}