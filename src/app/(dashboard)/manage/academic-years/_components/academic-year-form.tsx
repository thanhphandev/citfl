"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

import { academicYearSchema, AcademicYearFormValues } from "@/lib/validations/academic-year.schema";
import { createAcademicYear, updateAcademicYear, AcademicYearClientSafe } from "@/actions/academic-year.actions";
import { cn } from "@/lib/utils";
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

type AcademicYearFormProps =
    | {
        mode: "create";
        children: React.ReactNode;
    }
    | {
        mode: "update";
        academicYear: AcademicYearClientSafe;
        children: React.ReactNode;
    };

export function AcademicYearForm(props: AcademicYearFormProps) {
    const [isOpen, setIsOpen] = useState(false);
    const queryClient = useQueryClient();
    const isUpdateMode = props.mode === "update";

    const form = useForm<AcademicYearFormValues>({
        resolver: zodResolver(academicYearSchema),
        defaultValues: {
            name: "",
            description: "",
            startDate: undefined,
            endDate: undefined,
        },
    });

    useEffect(() => {
        if (isOpen && isUpdateMode) {
            form.reset({
                name: props.academicYear.name,
                description: props.academicYear.description || "",
                startDate: new Date(props.academicYear.startDate),
                endDate: new Date(props.academicYear.endDate),
            });
        } else if (isOpen && !isUpdateMode) {
            form.reset({
                name: "",
                description: "",
                startDate: new Date(),
                endDate: new Date(),
            });
        }
    }, [isOpen, isUpdateMode, props, form]);

    const mutation = useMutation({
        mutationFn: async (values: AcademicYearFormValues) => {
            const result = isUpdateMode
                ? await updateAcademicYear(props.academicYear._id, values)
                : await createAcademicYear(values);

            if (!result.success) {
                throw new Error(result.error || "Có lỗi xảy ra");
            }
            return result.data;
        },
        onSuccess: () => {
            toast.success(isUpdateMode ? "Cập nhật thành công!" : "Tạo mới thành công!");
            queryClient.invalidateQueries({ queryKey: ["academicYears"] });
            setIsOpen(false);
            form.reset();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Đã xảy ra lỗi.");
        },
    });

    const onSubmit = (values: AcademicYearFormValues) => {
        mutation.mutate(values);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{props.children}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{isUpdateMode ? "Cập nhật niên khóa" : "Tạo niên khóa mới"}</DialogTitle>
                    <DialogDescription>
                        {isUpdateMode
                            ? "Chỉnh sửa thông tin niên khóa."
                            : "Thêm niên khóa mới vào hệ thống."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tên niên khóa</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ví dụ: 2023-2024" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="startDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Ngày bắt đầu</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? (
                                                            format(field.value, "dd/MM/yyyy")
                                                        ) : (
                                                            <span>Chọn ngày</span>
                                                        )}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={(date: Date | undefined) => date && field.onChange(date)}
                                                    disabled={(date: Date) =>
                                                        date < new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="endDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Ngày kết thúc</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? (
                                                            format(field.value, "dd/MM/yyyy")
                                                        ) : (
                                                            <span>Chọn ngày</span>
                                                        )}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={(date: Date | undefined) => date && field.onChange(date)}
                                                    disabled={(date: Date) =>
                                                        date < new Date("1900-01-01")
                                                    }
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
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
