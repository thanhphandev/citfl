"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Plus, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { cn, slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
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
import { categorySchema, CategoryFormValues } from "@/lib/validations/category.schema";
import { createCategory, type CategoryClientSafe } from "@/actions/category.actions";

interface CategoryComboboxProps {
    categories: CategoryClientSafe[];
    value?: string;
    onChange: (value: string) => void;
    isLoading?: boolean;
    disabled?: boolean;
    allowCreate?: boolean;
}

export function CategoryCombobox({
    categories = [],
    value,
    onChange,
    isLoading,
    disabled,
    allowCreate = true,
}: CategoryComboboxProps) {
    const [open, setOpen] = React.useState(false);
    const [showCreateDialog, setShowCreateDialog] = React.useState(false);
    const queryClient = useQueryClient();

    const selectedCategory = categories.find((c) => c._id === value);

    const form = useForm<CategoryFormValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            name: "",
            category: "",
            color: "#3b82f6",
            description: "",
        },
    });

    // Auto-generate slug from name
    const watchedName = form.watch("name");
    React.useEffect(() => {
        if (watchedName) {
            form.setValue("category", slugify(watchedName));
        }
    }, [watchedName, form]);

    const mutation = useMutation({
        mutationFn: async (values: CategoryFormValues) => {
            const result = await createCategory(values);
            if (!result.success) {
                throw new Error(result.error || "Có lỗi xảy ra");
            }
            return result.data;
        },
        onSuccess: (data) => {
            toast.success("Tạo danh mục thành công!");
            queryClient.invalidateQueries({ queryKey: ["categories"] });
            setShowCreateDialog(false);
            form.reset();
            // Auto-select the newly created category
            if (data?._id) {
                onChange(data._id);
            }
        },
        onError: (error: Error) => {
            toast.error(error.message || "Đã xảy ra lỗi.");
        },
    });

    const onSubmit = (values: CategoryFormValues) => {
        mutation.mutate(values);
    };

    const handleOpenCreateDialog = () => {
        setOpen(false);
        setShowCreateDialog(true);
    };

    return (
        <>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between"
                        disabled={disabled || isLoading}
                    >
                        {value ? (
                            <div className="flex items-center gap-2">
                                {selectedCategory?.color && (
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedCategory.color }} />
                                )}
                                {selectedCategory?.name}
                            </div>
                        ) : (
                            <span className="text-muted-foreground">
                                {isLoading ? "Đang tải..." : "Chọn danh mục..."}
                            </span>
                        )}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                    <Command>
                        <CommandInput placeholder="Tìm danh mục..." />
                        <CommandList>
                            <CommandEmpty>Không tìm thấy danh mục.</CommandEmpty>
                            <CommandGroup>
                                {categories.map((category) => (
                                    <CommandItem
                                        key={category._id}
                                        value={category.name}
                                        onSelect={() => {
                                            onChange(category._id === value ? "" : category._id);
                                            setOpen(false);
                                        }}
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                value === category._id ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
                                            {category.name}
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            {allowCreate && (
                                <>
                                    <CommandSeparator />
                                    <CommandGroup>
                                        <CommandItem
                                            onSelect={handleOpenCreateDialog}
                                            className="text-primary"
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Tạo danh mục mới
                                        </CommandItem>
                                    </CommandGroup>
                                </>
                            )}
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Tạo danh mục mới</DialogTitle>
                        <DialogDescription>
                            Thêm danh mục mới nhanh chóng.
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
                                                <FormDescription className="text-xs">Viết liền không dấu</FormDescription>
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
                                                <FormLabel>Màu</FormLabel>
                                                <FormControl>
                                                    <Input type="color" className="w-12 h-10 p-1" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                                    Hủy
                                </Button>
                                <Button type="submit" disabled={mutation.isPending}>
                                    {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Tạo
                                </Button>
                            </div>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>
        </>
    );
}
