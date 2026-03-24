"use client";

import { useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { userSchema, UserFormValues } from "@/lib/validations/user.schema";
import { UserClientSafe } from "@/types/user";
import { createUser, updateUser } from "@/actions/user.actions";
import { getDepartmentsList } from "@/actions/department.actions";
import { DepartmentCombobox } from "@/components/shared/department-combobox";
import { ROLE_LABELS } from "@/constants/roles";
import { ActionResponse } from "@/lib/auth-helper";
import { DepartmentListItem } from "@/types/department";

interface UserFormProps {
  open: boolean;
  onClose: () => void;
  initialData?: UserClientSafe;
}

export function UserForm({ open, onClose, initialData }: UserFormProps) {
  const queryClient = useQueryClient();

  const [isUploading, setIsUploading] = useState(false);
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: initialData?.name || "",
      email: initialData?.email || "",
      password: "CITFL@2026",
      departmentId: initialData?.departmentId || "",
      role: (initialData?.role as "staff" | "manager" | "admin") || "staff",
      image: initialData?.image || "",
    },
  });

  // Fetch department list for parent selection
  const { data: departments, isLoading: isLoadingDepartments } = useQuery<
    ActionResponse<DepartmentListItem[]>
  >({
    queryKey: ["departmentsList"],
    queryFn: getDepartmentsList,
  });

  const mutation = useMutation({
    mutationFn: (data: UserFormValues) => {
      if (initialData) {
        return updateUser(initialData._id, data);
      }
      return createUser(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      toast.success(
        initialData
          ? "Đã cập nhật người dùng thành công"
          : "Đã tạo người dùng thành công"
      );
      form.reset();
      onClose();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Có lỗi xảy ra");
    },
  });

  const onSubmit = (data: UserFormValues) => {
    mutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Chỉnh sửa người dùng" : "Thêm người dùng mới"}
          </DialogTitle>
          <DialogDescription>
            {initialData
              ? "Cập nhật thông tin người dùng."
              : "Tạo người dùng mới trong hệ thống."}
            {!initialData && " Mật khẩu sẽ được tự động tạo nếu không nhập."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Họ và tên <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Nguyễn Văn A" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Email <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="nguyenvana@agu.edu.vn"
                      {...field}
                      disabled={!!initialData}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!initialData && (
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mật khẩu</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Để trống để tạo tự động"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Đơn vị</FormLabel>
                  <FormControl>
                    <DepartmentCombobox
                      departments={departments?.data ?? []}
                      value={field.value || ""}
                      onChange={field.onChange}
                      currentDepartmentId={undefined}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vai trò</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn vai trò" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(ROLE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ảnh đại diện</FormLabel>
                  <div className="flex items-center gap-4">
                    {field.value && (
                      <div className="relative h-16 w-16 overflow-hidden rounded-full border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={field.value}
                          alt="Avatar preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <FormControl>
                      <div className="flex-1">
                        <Input
                          type="file"
                          accept="image/*"
                          disabled={isUploading || mutation.isPending}
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setIsUploading(true);
                              try {
                                const formData = new FormData();
                                formData.append("file", file);
                                const res = await fetch("/api/upload", {
                                  method: "POST",
                                  body: formData,
                                });

                                if (!res.ok) throw new Error("Upload failed");

                                const data = await res.json();
                                field.onChange(data.url);
                                toast.success("Đã tải ảnh lên thành công");
                              } catch (error) {
                                toast.error("Tải ảnh thất bại");
                                console.error(error);
                              } finally {
                                setIsUploading(false);
                              }
                            }
                          }}
                        />
                        {field.value && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="mt-1 h-auto p-0 text-xs text-destructive hover:text-destructive/90"
                            onClick={() => field.onChange("")}
                          >
                            Xóa ảnh
                          </Button>
                        )}
                      </div>
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={mutation.isPending}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? "Đang xử lý..."
                  : initialData
                    ? "Cập nhật"
                    : "Tạo mới"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
