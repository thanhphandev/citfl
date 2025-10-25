'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog'
import { authClient, useSession } from '@/lib/auth-client'

const passwordSchema = z.object({
  password: z.string().min(1, "Vui lòng nhập mật khẩu."),
})

type PasswordFormValues = z.infer<typeof passwordSchema>

interface TwoFactorManagementProps {
  isEnabled: boolean
}

export function TwoFactorManagement({ isEnabled }: TwoFactorManagementProps) {
  const { refetch } = useSession()
  const [dialogMode, setDialogMode] = useState<'enable' | 'disable' | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  })

  const resetFlow = () => {
    setDialogMode(null)
    form.reset()
    setIsLoading(false)
  }

  const handleSubmit = form.handleSubmit(async ({ password }) => {
    setIsLoading(true)
    const isEnable = dialogMode === 'enable'
    const toastId = toast.loading(`${isEnable ? 'Đang kích hoạt' : 'Đang vô hiệu hóa'} 2FA...`)

    try {
      const action = isEnable
        ? authClient.twoFactor.enable({ password })
        : authClient.twoFactor.disable({ password })

      const { error } = await action
      if (error) throw error

      toast.success(`${isEnable ? 'Kích hoạt' : 'Vô hiệu hóa'} 2FA thành công!`, { id: toastId })
      resetFlow()
    } catch (err) {
      toast.error("Không thể hoàn tất yêu cầu. Vui lòng kiểm tra lại mật khẩu.", { id: toastId })
    } finally {
      setIsLoading(false)
    }
  })

  return (
    <>
      <div className="flex items-center space-x-2">
        <Switch
          id="2fa-switch"
          checked={isEnabled}
          onCheckedChange={(checked) => setDialogMode(checked ? 'enable' : 'disable')}
        />
        <Label htmlFor="2fa-switch">
          {isEnabled ? 'Đã bật (Bảo vệ bằng Email OTP)' : 'Đã tắt'}
        </Label>
      </div>

      <Dialog open={!!dialogMode} onOpenChange={(open) => !open && resetFlow()}>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>
                {dialogMode === 'enable' ? 'Kích hoạt' : 'Vô hiệu hóa'} xác thực hai yếu tố
              </DialogTitle>
              <DialogDescription>
                {dialogMode === 'enable'
                  ? 'Thao tác này sẽ yêu cầu mã OTP gửi qua email mỗi khi bạn đăng nhập. Vui lòng xác nhận mật khẩu để tiếp tục.'
                  : 'Tài khoản của bạn sẽ kém an toàn hơn. Vui lòng xác nhận mật khẩu để tiếp tục.'}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-3.5 py-4">
              <Label className='' htmlFor="password">Mật khẩu</Label>
              <Input
                id="password"
                type="password"
                {...form.register('password')}
                disabled={isLoading}
              />
              {form.formState.errors.password && (
                <p className="mt-1 text-xs text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="ghost" onClick={resetFlow}>
                  Hủy
                </Button>
              </DialogClose>
              <Button
                type="submit"
                variant={dialogMode === 'disable' ? 'destructive' : 'default'}
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 size-4 animate-spin" />}
                {dialogMode === 'enable' ? 'Kích hoạt' : 'Vô hiệu hóa'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
