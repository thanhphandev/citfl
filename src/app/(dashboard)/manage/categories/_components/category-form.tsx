"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { slugify } from "@/lib/utils";
import { categorySchema, CategoryFormValues } from "@/lib/validations/category.schema";
import { createCategory, updateCategory, CategoryClientSafe } from "@/actions/category.actions";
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
    FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type CategoryFormProps =
    | {
        mode: "create";
        children: React.ReactNode;
    }
    | {
        mode: "update";
        category: CategoryClientSafe;
        children: React.ReactNode;
    };

export function CategoryForm(props: CategoryFormProps) {
    const [isOpen, setIsOpen] = useState(false);
    const queryClient = useQueryClient();
    const isUpdateMode = props.mode === "update";

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: "",
            category: "",
            color: "#000000",
            description: "",
        },
    });

    useEffect(() => {
        if (isOpen && isUpdateMode) {
            form.reset({
                name: props.category.name,
                category: props.category.category,
                color: props.category.color,
                description: props.category.description || "",
            });
        } else if (isOpen && !isUpdateMode) {
            form.reset({
                name: "",
                category: "",
                color: "#000000",
                description: "",
            });
        }
    }, [isOpen, isUpdateMode, props, form]);

    // Auto-generate slug from name (only in create mode)
    const watchedName = form.watch("name");
    useEffect(() => {
        if (!isUpdateMode && watchedName) {
            form.setValue("category", slugify(watchedName));
        }
    }, [watchedName, isUpdateMode, form]);

    const mutation = useMutation({
        mutationFn: async (values: CategoryFormValues) => {
            const result = isUpdateMode
                ? await updateCategory(props.category._id, values)
                : await createCategory(values);

            if (!result.success) {
                throw new Error(result.error || "Có lỗi xảy ra");
            }
            return result.data;
        },
        onSuccess: () => {
            toast.success(isUpdateMode ? "Cập nhật thành công!" : "Tạo mới thành công!");
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            setIsOpen(false);
            form.reset();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Đã xảy ra lỗi.");
        },
    });

    const onSubmit = (values: CategoryFormValues) => {
        mutation.mutate(values);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{props.children}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{isUpdateMode ? "Cập nhật danh mục" : "Tạo danh mục mới"}</DialogTitle>
                    <DialogDescription>
                        {isUpdateMode
                            ? "Chỉnh sửa thông tin danh mục."
                            : "Thêm danh mục mới vào hệ thống."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tên danh mục</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ví dụ: Giảng dạy" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <FormField
                                    control={form.control}
                                    name="category"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Mã (Slug)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="teaching" {...field} />
                                            </FormControl>
                                            <FormDescription className="text-xs">Viết liền không dấu (vd: teaching)</FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div>
                                <FormField
                                    control={form.control}
                                    name="color"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Màu sắc</FormLabel>
                                            <FormControl>
                                                <div className="flex items-center gap-2">
                                                    <Input type="color" className="w-12 h-10 p-1" {...field} />
                                                    <Input placeholder="#000000" className="w-24" {...field} />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        </div>

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mô tả</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Mô tả..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Hủy</Button>
                            <Button type="submit" disabled={mutation.isPending}>
                                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isUpdateMode ? "Lưu" : "Tạo"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
