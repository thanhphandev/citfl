"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import {
    Loader2,
    CalendarIcon,
    Target,
    Send,
    Save,
    FileText,
    TrendingUp,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { reportSchema, ReportFormValues } from "@/lib/validations/report.schema";
import { createReport, submitReport, updateReport } from "@/actions/report.actions";
import {
    FileUploadDropzone,
    UploadedFile,
} from "@/components/shared/file-upload-dropzone";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AssignmentClientSafe } from "@/actions/assignment.actions";

interface ReportDialogProps {
    assignment: AssignmentClientSafe;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ReportDialog({ assignment, open, onOpenChange }: ReportDialogProps) {
    const [step, setStep] = useState<"form" | "preview">("form");
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const queryClient = useQueryClient();

    const form = useForm<ReportFormValues>({
        resolver: zodResolver(reportSchema),
        defaultValues: {
            assignmentId: assignment._id,
            value: 0,
            notes: "",
            executionDate: new Date(),
            attachments: [],
        },
    });

    const watchValue = form.watch("value");
    const newProgress = Math.min(
        100,
        Math.round(((assignment.currentValue + watchValue) / assignment.targetValue) * 100)
    );

    const createMutation = useMutation({
        mutationFn: async (values: ReportFormValues) => {
            const result = await createReport({
                ...values,
                attachments: uploadedFiles,
            });
            if (!result.success) throw new Error(result.error);
            return result.data;
        },
        onSuccess: async (data) => {
            // Auto submit
            const submitResult = await submitReport(data!._id);
            if (!submitResult.success) {
                toast.error("Đã lưu nhưng không thể gửi: " + submitResult.error);
                return;
            }

            toast.success("Báo cáo đã được gửi thành công!");
            queryClient.invalidateQueries({ queryKey: ["myAssignments"] });
            queryClient.invalidateQueries({ queryKey: ["assignments"] });
            onOpenChange(false);
            form.reset();
            setUploadedFiles([]);
            setStep("form");
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const saveDraftMutation = useMutation({
        mutationFn: async (values: ReportFormValues) => {
            const result = await createReport({
                ...values,
                attachments: uploadedFiles,
            });
            if (!result.success) throw new Error(result.error);
            return result.data;
        },
        onSuccess: () => {
            toast.success("Đã lưu bản nháp!");
            queryClient.invalidateQueries({ queryKey: ["myAssignments"] });
            onOpenChange(false);
            form.reset();
            setUploadedFiles([]);
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const handleFilesUploaded = (files: UploadedFile[]) => {
        setUploadedFiles((prev) => [...prev, ...files]);
    };

    const handleRemoveFile = (index: number) => {
        setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const onSubmit = (values: ReportFormValues) => {
        createMutation.mutate(values);
    };

    const onSaveDraft = () => {
        const values = form.getValues();
        saveDraftMutation.mutate(values);
    };

    const isPending = createMutation.isPending || saveDraftMutation.isPending;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-primary" />
                        Báo cáo tiến độ
                    </DialogTitle>
                    <DialogDescription>
                        Cập nhật tiến độ cho KPI: <strong>{assignment.title}</strong>
                    </DialogDescription>
                </DialogHeader>

                {/* Current Progress */}
                <div className="bg-muted/50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Tiến độ hiện tại</span>
                        <span className="font-medium">
                            {assignment.currentValue}/{assignment.targetValue} {assignment.unit}
                        </span>
                    </div>
                    <Progress value={assignment.progress} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{assignment.progress}%</span>
                        <span>Mục tiêu: {assignment.targetValue} {assignment.unit}</span>
                    </div>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <Tabs value={step} onValueChange={(v) => setStep(v as "form" | "preview")}>
                            <TabsList className="w-full">
                                <TabsTrigger value="form" className="flex-1">
                                    1. Nhập thông tin
                                </TabsTrigger>
                                <TabsTrigger value="preview" className="flex-1">
                                    2. Xem lại & Gửi
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="form" className="space-y-6 mt-6">
                                {/* Value Input */}
                                <FormField
                                    control={form.control}
                                    name="value"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-2">
                                                <Target className="w-4 h-4" />
                                                Giá trị đạt được
                                            </FormLabel>
                                            <FormControl>
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        className="text-lg font-medium"
                                                        {...field}
                                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                                    />
                                                    <span className="text-muted-foreground font-medium">
                                                        {assignment.unit}
                                                    </span>
                                                </div>
                                            </FormControl>
                                            <FormDescription>
                                                Nhập giá trị bạn đã hoàn thành trong kỳ báo cáo này
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* New Progress Preview */}
                                {watchValue > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-800"
                                    >
                                        <TrendingUp className="w-5 h-5 text-green-500" />
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-green-700 dark:text-green-300">
                                                Tiến độ mới: {newProgress}%
                                            </p>
                                            <p className="text-xs text-green-600 dark:text-green-400">
                                                {assignment.currentValue + watchValue}/{assignment.targetValue} {assignment.unit}
                                            </p>
                                        </div>
                                        {newProgress >= 100 && (
                                            <Badge className="bg-green-500">Hoàn thành!</Badge>
                                        )}
                                    </motion.div>
                                )}

                                {/* Execution Date */}
                                <FormField
                                    control={form.control}
                                    name="executionDate"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>Ngày thực hiện</FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant="outline"
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value && "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value
                                                                ? format(field.value, "dd/MM/yyyy", { locale: vi })
                                                                : "Chọn ngày"}
                                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={field.value}
                                                        onSelect={field.onChange}
                                                        disabled={(date) => date > new Date()}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Notes */}
                                <FormField
                                    control={form.control}
                                    name="notes"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Ghi chú</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Mô tả chi tiết công việc đã thực hiện..."
                                                    className="min-h-[100px] resize-none"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* File Upload */}
                                <div className="space-y-2">
                                    <FormLabel>Minh chứng đính kèm</FormLabel>
                                    <FileUploadDropzone
                                        onFilesUploaded={handleFilesUploaded}
                                        existingFiles={uploadedFiles}
                                        onRemoveFile={handleRemoveFile}
                                        maxFiles={5}
                                    />
                                </div>

                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        onClick={() => setStep("preview")}
                                        disabled={!form.formState.isValid}
                                    >
                                        Tiếp tục
                                    </Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="preview" className="space-y-6 mt-6">
                                {/* Summary */}
                                <div className="space-y-4 bg-muted/30 rounded-xl p-4">
                                    <h4 className="font-medium">Tóm tắt báo cáo</h4>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-muted-foreground">Giá trị đạt được</p>
                                            <p className="font-medium text-lg">
                                                +{watchValue} {assignment.unit}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Tiến độ mới</p>
                                            <p className="font-medium text-lg text-green-600">{newProgress}%</p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Ngày thực hiện</p>
                                            <p className="font-medium">
                                                {format(form.getValues("executionDate"), "dd/MM/yyyy", { locale: vi })}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-muted-foreground">Minh chứng</p>
                                            <p className="font-medium">{uploadedFiles.length} file</p>
                                        </div>
                                    </div>
                                    {form.getValues("notes") && (
                                        <div>
                                            <p className="text-muted-foreground text-sm">Ghi chú</p>
                                            <p className="text-sm mt-1">{form.getValues("notes")}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="flex gap-3 justify-end">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setStep("form")}
                                        disabled={isPending}
                                    >
                                        Quay lại
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={onSaveDraft}
                                        disabled={isPending}
                                    >
                                        {saveDraftMutation.isPending && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        <Save className="w-4 h-4 mr-2" />
                                        Lưu nháp
                                    </Button>
                                    <Button type="submit" disabled={isPending}>
                                        {createMutation.isPending && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        <Send className="w-4 h-4 mr-2" />
                                        Gửi báo cáo
                                    </Button>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
