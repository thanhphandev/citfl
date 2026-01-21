"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  DepartmentFormValues,
  departmentSchema,
} from "@/lib/validations/department.schema";
import {
  getDepartmentsList,
  createDepartment,
  updateDepartment,
} from "@/actions/department.actions";
import { getUsersList } from "@/actions/user.actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DepartmentCombobox } from "@/components/shared/department-combobox";
import { UserCombobox } from "@/components/shared/user-combobox";
import type { ActionResponse } from "@/lib/auth-helper";
import type {
  DepartmentListItem,
  UserListItem,
  DepartmentClientSafe,
} from "@/types/department";

type DepartmentFormProps =
  | {
    mode: "create";
    children: React.ReactNode;
  }
  | {
    mode: "update";
    department: DepartmentClientSafe;
    children: React.ReactNode;
  };

export function DepartmentForm(props: DepartmentFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const isUpdateMode = props.mode === "update";

  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: "",
      code: "",
      description: "",
      parentId: "",
      headId: "",
    },
  });

  // Reset form when dialog opens
  useEffect(() => {
    if (isOpen && isUpdateMode) {
      form.reset({
        name: props.department.name,
        code: props.department.code,
        description: props.department.description || "",
        parentId: props.department.parentId || "",
        headId: props.department.headId || "",
      });
    } else if (isOpen && !isUpdateMode) {
      form.reset({
        name: "",
        code: "",
        description: "",
        parentId: "",
        headId: "",
      });
    }
  }, [isOpen, isUpdateMode, props, form]);

  // Fetch department list for parent selection
  const { data: departments, isLoading: isLoadingDepartments } = useQuery<
    ActionResponse<DepartmentListItem[]>
  >({
    queryKey: ["departmentsList"],
    queryFn: getDepartmentsList,
    enabled: isOpen,
  });


  // Fetch user list for head selection
  const { data: users, isLoading: isLoadingUsers } = useQuery<
    ActionResponse<UserListItem[]>
  >({
    queryKey: ["usersList"],
    queryFn: getUsersList,
    enabled: isOpen,
  });

  // Mutation for create/update
  const mutation = useMutation({
    mutationFn: async (values: DepartmentFormValues) => {
      const result = isUpdateMode
        ? await updateDepartment(props.department._id, values)
        : await createDepartment(values);

      if (!result.success) {
        throw new Error(result.error || "Có lỗi xảy ra");
      }
      return result.data;
    },
    onSuccess: () => {
      toast.success(
        isUpdateMode ? "Cập nhật thành công!" : "Tạo mới thành công!"
      );
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["departmentsList"] });
      queryClient.invalidateQueries({ queryKey: ["usersList"] });
      setIsOpen(false);
      form.reset();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Đã xảy ra lỗi. Vui lòng thử lại.");
    },
  });

  const onSubmit = (values: DepartmentFormValues) => {
    mutation.mutate(values);
  };

  const currentDepartmentId = isUpdateMode ? props.department._id : undefined;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isUpdateMode ? "Cập nhật Phòng ban" : "Tạo Phòng ban mới"}
          </DialogTitle>
          <DialogDescription>
            {isUpdateMode
              ? `Chỉnh sửa thông tin cho phòng ban "${props.department.name}"`
              : "Điền thông tin để tạo một phòng ban mới."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên phòng ban</FormLabel>
                  <FormControl>
                    <Input placeholder="Phòng Công tác Sinh viên" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mã phòng ban</FormLabel>
                  <FormControl>
                    <Input placeholder="CTSV" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parentId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Đơn vị cấp trên</FormLabel>
                  <FormControl>
                    <DepartmentCombobox
                      departments={departments?.data || []}
                      isLoading={isLoadingDepartments}
                      value={field.value || ""}
                      onChange={field.onChange}
                      disabled={mutation.isPending}
                      currentDepartmentId={currentDepartmentId}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="headId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Trưởng phòng</FormLabel>
                  <FormControl>
                    <UserCombobox
                      users={users?.data || []}
                      isLoading={isLoadingUsers}
                      value={field.value || ""}
                      onChange={field.onChange}
                      disabled={mutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Mô tả ngắn..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={mutation.isPending}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isUpdateMode ? "Lưu thay đổi" : "Tạo mới"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}