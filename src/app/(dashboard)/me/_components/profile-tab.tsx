'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { Loader2, ImagePlus } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { TabsContent } from '@/components/ui/tabs'

import { updateUser } from '@/lib/auth/auth-client'
import { fadeIn } from '../utils/effect'
import { User } from '@/lib/auth/auth'
import { ProfileFormValues, profileSchema } from '@/lib/validations/profile'
import { uploadImage } from '@/lib/upload'
import { ROLE_LABELS } from '@/constants/roles'


export default function ProfileTab({ user }: { user: User }) {
  const [previewUrl, setPreviewUrl] = useState<string>(user.image ?? '')
  const [uploading, setUploading] = useState(false)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name ?? '',
      phone: user.phone ?? '',
      image: user.image ?? '',
    },
  })

  const avatarFallback =
    user.name?.split(' ').pop()?.[0]?.toUpperCase() ?? 'U'

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const toastId = toast.loading('Đang tải ảnh lên...')

    try {
      const uploadedUrl = await uploadImage(file)
      setPreviewUrl(uploadedUrl)
      form.setValue('image', uploadedUrl)
      toast.success('Tải ảnh thành công!', { id: toastId })
    } catch (err) {
      console.error(err)
      toast.error('Tải ảnh thất bại.', { id: toastId })
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      name: values.name.trim(),
      phone: values.phone?.trim() || undefined,
      image: values.image?.trim() || undefined,
    }

    const toastId = toast.loading('Đang cập nhật hồ sơ...')

    try {
      await updateUser(payload)
      toast.success('Cập nhật thành công!', { id: toastId })
    } catch (err) {
      console.error(err)
      toast.error('Cập nhật thất bại. Vui lòng thử lại!', { id: toastId })
    }
  })

  const role =
      (user.role ? ROLE_LABELS[user.role] : undefined) ||
      user.role

  return (
    <TabsContent value="profile" forceMount>
      <motion.div {...fadeIn} className="space-y-6">
        <Card className="border-border/50 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Hồ sơ cá nhân
            </CardTitle>
            <CardDescription>
              Quản lý thông tin cá nhân và ảnh đại diện.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={onSubmit} className="space-y-8">
              {/* Avatar Upload */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <Avatar className="size-24 border">
                    <AvatarImage
                      src={previewUrl || undefined}
                      alt={user.name ?? 'Người dùng'}
                    />
                    <AvatarFallback>{avatarFallback}</AvatarFallback>
                  </Avatar>
                  <label
                    htmlFor="avatar-upload"
                    className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground rounded-full p-2 cursor-pointer hover:bg-primary/90 transition"
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ImagePlus className="size-4" />
                    )}
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                    disabled={uploading}
                  />
                </div>

                <p className="text-sm text-muted-foreground">
                  Vai trò: <span className="font-medium text-foreground">
                    {role ?? 'Người dùng'}
                  </span>
                </p>
              </div>

              <Separator />

              {/* Profile Info */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Họ và tên</Label>
                  <Input
                    id="name"
                    placeholder="Nguyễn Văn A"
                    {...form.register('name')}
                  />
                  {form.formState.errors.name && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Số điện thoại</Label>
                  <Input
                    id="phone"
                    placeholder="0912345678"
                    {...form.register('phone')}
                  />
                  {form.formState.errors.phone && (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    form.reset({
                      name: user.name ?? '',
                      phone: user.phone ?? '',
                      image: user.image ?? '',
                    })
                  }
                  disabled={form.formState.isSubmitting}
                >
                  Khôi phục
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? (
                    <Loader2 className="mr-2 size-4 animate-spin" />
                  ) : null}
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </TabsContent>
  )
}
