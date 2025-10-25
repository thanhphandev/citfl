'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ShieldCheck, Loader2 } from 'lucide-react'

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { TabsContent } from '@/components/ui/tabs'

import {
    changePassword,
} from '@/lib/auth-client'
import { fadeIn } from '../utils/effect'
import { ChangePasswordFormValues, changePasswordSchema } from '@/lib/validations/profile'
import { toast } from 'sonner'
import { User } from '@/lib/auth'
import { TwoFactorManagement } from './two-factor-management'


export default function SecurityTab({ user } : { user : User}) {
    const isTwoFactorEnabled = Boolean(user?.twoFactorEnabled);
    const passwordForm = useForm({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            currentPassword: '',
            newPassword: '',
            confirmNewPassword: '',
            revokeOtherSessions: false,
        },
    })

    const handlePasswordSubmit = async (data: ChangePasswordFormValues) => {
        try {
            const result = await changePassword({
                currentPassword: data.currentPassword || '',
                newPassword: data.newPassword,
                revokeOtherSessions: data.revokeOtherSessions,
            })
            if(result.error?.code === "INVALID_PASSWORD") {
                toast.error("Mật khẩu hiện tại không đúng!")
                return
            }
            passwordForm.reset()
            toast.success('Mật khẩu đã được cập nhật thành công!')
        } catch (err) {
            console.error(err)
            toast.error("Không thể đổi mật khẩu lúc này!")
        }
    }

    return (
        <TabsContent value="security" forceMount>
            <motion.div {...fadeIn} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Đổi mật khẩu</CardTitle>
                        <CardDescription>
                            Chọn mật khẩu mạnh để bảo vệ tài khoản của bạn.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)}
                            className="space-y-4"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">Mật khẩu hiện tại</Label>
                                <Input id="currentPassword" type="password" {...passwordForm.register('currentPassword')} />
                                {passwordForm.formState.errors.currentPassword && (
                                    <p className="text-xs text-destructive">
                                        {passwordForm.formState.errors.currentPassword.message}
                                    </p>
                                )}
                            </div>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="newPassword">Mật khẩu mới</Label>
                                    <Input id="newPassword" type="password" {...passwordForm.register('newPassword')} />
                                    {passwordForm.formState.errors.newPassword ? (
                                        <p className="text-xs text-destructive">
                                            {passwordForm.formState.errors.newPassword.message}
                                        </p>
                                    ) : (
                                        <p className="text-xs text-muted-foreground">
                                            Tối thiểu 8 ký tự, có chữ hoa và số.
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirmNewPassword">Nhập lại mật khẩu</Label>
                                    <Input
                                        id="confirmNewPassword"
                                        type="password"
                                        {...passwordForm.register('confirmNewPassword')}
                                    />
                                    {passwordForm.formState.errors.confirmNewPassword && (
                                        <p className="text-xs text-destructive">
                                            {passwordForm.formState.errors.confirmNewPassword.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="rounded-lg border p-4">
                                <Controller
                                    control={passwordForm.control}
                                    name="revokeOtherSessions"
                                    render={({ field }) => (
                                        <div className="flex items-start gap-3">
                                            <Checkbox
                                                id="revokeOtherSessions"
                                                checked={field.value}
                                                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                                            />
                                            <div className="space-y-1">
                                                <Label htmlFor="revokeOtherSessions" className="flex items-center gap-2 text-sm">
                                                    <ShieldCheck className="size-4" /> Đăng xuất khỏi thiết bị khác
                                                </Label>
                                                <p className="text-xs text-muted-foreground">
                                                    Các phiên đăng nhập khác sẽ bị đăng xuất để đảm bảo an toàn.
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>

                            <div className="flex justify-end">
                                <Button type="submit" disabled={passwordForm.formState.isSubmitting}>
                                    {passwordForm.formState.isSubmitting ? (
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                    ) : (
                                        <ShieldCheck className="mr-2 size-4" />
                                    )}
                                    Lưu mật khẩu mới
                                </Button>
                            </div>
                        </form>

                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Xác thực hai yếu tố (2FA)</CardTitle>
                        <CardDescription>
                            Thêm lớp bảo mật bổ sung cho tài khoản của bạn bằng xác thực hai yếu tố.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <TwoFactorManagement isEnabled={isTwoFactorEnabled}  />
                    </CardContent>
                </Card>
            </motion.div>
        </TabsContent>
    )
}
