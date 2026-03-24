"use client";

import { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { kpiTemplateSchema, KPITemplateFormValues } from "@/lib/validations/kpi-template.schema";
import { createKPITemplate, updateKPITemplate, KPITemplateClientSafe } from "@/actions/kpi-template.actions";
import { getCategories } from "@/actions/category.actions";
import { getAcademicYears } from "@/actions/academic-year.actions";
import { CategoryCombobox } from "@/components/shared/category-combobox";
import { AcademicYearCombobox } from "@/components/shared/academic-year-combobox";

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
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { ActionResponse } from "@/lib/auth-helper";
import type { CategoryClientSafe } from "@/actions/category.actions";
import type { AcademicYearClientSafe } from "@/actions/academic-year.actions";

type KPITemplateFormProps =
    | {
        mode: "create";
        children: React.ReactNode;
    }
    | {
        mode: "update";
        template: KPITemplateClientSafe;
        children: React.ReactNode;
    };

export function KPITemplateForm(props: KPITemplateFormProps) {
    const [isOpen, setIsOpen] = useState(false);
    const queryClient = useQueryClient();
    const isUpdateMode = props.mode === "update";

    const form = useForm<KPITemplateFormValues>({
        resolver: zodResolver(kpiTemplateSchema),
        defaultValues: {
            name: "",
            code: "",
            category: "",
            academicYearId: null,
            targetValue: 0,
            unit: "",
            frequency: "monthly",
            isQuantitative: true,
            description: "",
        },
    });

    // Fetch Categories
    const { data: categories, isLoading: isLoadingCategories } = useQuery<ActionResponse<CategoryClientSafe[]>>({
        queryKey: ["categories"],
        queryFn: getCategories,
        enabled: isOpen,
    });

    // Fetch Academic Years
    const { data: academicYears, isLoading: isLoadingyears } = useQuery<ActionResponse<AcademicYearClientSafe[]>>({
        queryKey: ["academicYears"],
        queryFn: getAcademicYears,
        enabled: isOpen,
    });

    useEffect(() => {
        if (isOpen && isUpdateMode) {
            form.reset({
                name: props.template.name,
                code: props.template.code,
                category: props.template.categoryId,
                academicYearId: props.template.academicYearId || null,
                targetValue: props.template.targetValue || 0,
                unit: props.template.unit,
                frequency: props.template.frequency as any,
                isQuantitative: props.template.isQuantitative,
                description: props.template.description || "",
            });
        } else if (isOpen && !isUpdateMode) {
            form.reset({
                name: "",
                code: "",
                category: "",
                academicYearId: null,
                targetValue: 0,
                unit: "",
                frequency: "monthly",
                isQuantitative: true,
                description: "",
            });
        }
    }, [isOpen, isUpdateMode, props, form]);

    const mutation = useMutation({
        mutationFn: async (values: KPITemplateFormValues) => {
            const result = isUpdateMode
                ? await updateKPITemplate(props.template._id, values)
                : await createKPITemplate(values);

            if (!result.success) {
                throw new Error(result.error || "Có lỗi xảy ra");
            }
            return result.data;
        },
        onSuccess: () => {
            toast.success(isUpdateMode ? "Cập nhật thành công!" : "Tạo mới thành công!");
            queryClient.invalidateQueries({ queryKey: ["kpiTemplates"] });
            setIsOpen(false);
            form.reset();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Đã xảy ra lỗi.");
        },
    });

    const onSubmit: SubmitHandler<KPITemplateFormValues> = (values) => {
        mutation.mutate(values);
    };

    const isQuantitative = form.watch("isQuantitative");

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{props.children}</DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{isUpdateMode ? "Cập nhật Mẫu KPI" : "Tạo Mẫu KPI mới"}</DialogTitle>
                    <DialogDescription>
                        {isUpdateMode
                            ? "Chỉnh sửa thông số KPI."
                            : "Thiết lập chỉ số KPI mới cho hệ thống."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tên chỉ số KPI</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Ví dụ: Doanh thu tháng" {...field} />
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
                                        <FormLabel>Mã KPI</FormLabel>
                                        <FormControl>
                                            <Input placeholder="KPI_01" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Danh mục</FormLabel>
                                        <FormControl>
                                            <CategoryCombobox
                                                categories={categories?.data || []}
                                                isLoading={isLoadingCategories}
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="academicYearId"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Niên khóa (Tùy chọn)</FormLabel>
                                        <FormControl>
                                            <AcademicYearCombobox
                                                academicYears={academicYears?.data || []}
                                                isLoading={isLoadingyears}
                                                value={field.value || ""}
                                                onChange={field.onChange}
                                            />
                                        </FormControl>
                                        <FormDescription>Để trống nếu áp dụng chung.</FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="flex items-center space-x-2 py-2">
                            <FormField
                                control={form.control}
                                name="isQuantitative"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 w-full">
                                        <FormControl>
                                            <Checkbox
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                        <div className="space-y-1 leading-none">
                                            <FormLabel>
                                                KPI Định lượng (Có con số cụ thể)
                                            </FormLabel>
                                            <FormDescription>
                                                Bỏ chọn nếu đây là KPI định tính (chỉ đánh giá đạt/không đạt).
                                            </FormDescription>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        </div>

                        {isQuantitative && (
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="targetValue"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Mục tiêu mặc định</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="unit"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Đơn vị tính</FormLabel>
                                            <FormControl>
                                                <Input placeholder="VND, Người, %..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        )}

                        {!isQuantitative && (
                            <FormField
                                control={form.control}
                                name="unit"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Đơn vị/Kết quả</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Xếp loại..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

                        <FormField
                            control={form.control}
                            name="frequency"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tần suất đo lường</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Chọn tần suất" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="daily">Hàng ngày</SelectItem>
                                            <SelectItem value="monthly">Hàng tháng</SelectItem>
                                            <SelectItem value="quarterly">Hàng quý</SelectItem>
                                            <SelectItem value="yearly">Hàng năm</SelectItem>
                                            <SelectItem value="event">Theo sự kiện</SelectItem>
                                            <SelectItem value="on-demand">Khi có yêu cầu</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Mô tả chi tiết</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Hướng dẫn cách tính hoặc ghi chú..." {...field} />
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
