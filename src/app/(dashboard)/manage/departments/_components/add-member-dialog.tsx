"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, Check } from "lucide-react";
import { cn } from "@/lib/utils";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { getUsersList } from "@/actions/user.actions";
import { addMembersToDepartment } from "@/actions/department.actions";
import type { ActionResponse } from "@/lib/auth-helper";
import type { UserListItem } from "@/types/user";

interface AddMemberDialogProps {
    departmentId: string;
    departmentName: string;
    children?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function AddMemberDialog({
    departmentId,
    departmentName,
    children,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
}: AddMemberDialogProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
    const queryClient = useQueryClient();

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const onOpenChange = isControlled ? controlledOnOpenChange : setInternalOpen;

    // Fetch users
    const { data: usersData, isLoading: isLoadingUsers } = useQuery<
        ActionResponse<UserListItem[]>
    >({
        queryKey: ["usersList"],
        queryFn: getUsersList,
        enabled: open,
    });

    const users = usersData?.data || [];

    // Mutation to add members
    const mutation = useMutation({
        mutationFn: async (userIds: string[]) => {
            const result = await addMembersToDepartment(departmentId, userIds);
            if (!result.success) {
                throw new Error(result.error || "Có lỗi xảy ra");
            }
            return result.data;
        },
        onSuccess: () => {
            toast.success(`Đã thêm ${selectedUserIds.length} nhân viên vào ${departmentName}`);
            queryClient.invalidateQueries({ queryKey: ["departments"] });
            queryClient.invalidateQueries({ queryKey: ["users"] });
            queryClient.invalidateQueries({ queryKey: ["usersList"] }); // Refresh list if needed

            if (onOpenChange) {
                onOpenChange(false);
            }
            setSelectedUserIds([]);
        },
        onError: (error: Error) => {
            toast.error(error.message || "Đã xảy ra lỗi. Vui lòng thử lại.");
        },
    });

    const handleToggleUser = (userId: string) => {
        setSelectedUserIds((prev) =>
            prev.includes(userId)
                ? prev.filter((id) => id !== userId)
                : [...prev, userId]
        );
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedUserIds(users.map((u) => u._id));
        } else {
            setSelectedUserIds([]);
        }
    };

    const handleSubmit = () => {
        if (selectedUserIds.length === 0) {
            toast.warning("Vui lòng chọn ít nhất một nhân viên");
            return;
        }
        mutation.mutate(selectedUserIds);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {children && <DialogTrigger asChild>{children}</DialogTrigger>}
            <DialogContent className="sm:max-w-lg flex flex-col max-h-[85vh]">
                <DialogHeader>
                    <DialogTitle>Thêm nhân viên</DialogTitle>
                    <DialogDescription>
                        Thêm nhân viên vào phòng ban <span className="font-semibold text-primary">{departmentName}</span>
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 min-h-0 flex flex-col gap-4 py-4">
                    <div className="flex items-center justify-between px-1">
                        <span className="text-sm text-muted-foreground">
                            Đã chọn: <span className="font-medium text-foreground">{selectedUserIds.length}</span>
                        </span>
                        {users.length > 0 && (
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="select-all"
                                    checked={selectedUserIds.length === users.length && users.length > 0}
                                    onCheckedChange={handleSelectAll}
                                />
                                <label
                                    htmlFor="select-all"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                    Chọn tất cả
                                </label>
                            </div>
                        )}
                    </div>

                    <div className="border rounded-md flex-1 min-h-0 overflow-hidden">
                        <Command className="h-full">
                            <CommandInput placeholder="Tìm kiếm nhân viên..." />
                            <CommandList className="h-full max-h-[300px]">
                                {isLoadingUsers ? (
                                    <div className="p-4 text-center text-sm text-muted-foreground">
                                        <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
                                        Đang tải danh sách...
                                    </div>
                                ) : (
                                    <>
                                        <CommandEmpty>Không tìm thấy nhân viên nào.</CommandEmpty>
                                        <CommandGroup>
                                            {users.map((user) => {
                                                const isSelected = selectedUserIds.includes(user._id);
                                                return (
                                                    <CommandItem
                                                        key={user._id}
                                                        value={`${user.name}-${user.email}`}
                                                        onSelect={() => handleToggleUser(user._id)}
                                                        className="cursor-pointer"
                                                    >
                                                        <div className={cn(
                                                            "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                                            isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible"
                                                        )}
                                                        >
                                                            <Check className={cn("h-4 w-4")} />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span>{user.name}</span>
                                                            <span className="text-xs text-muted-foreground">{user.email}</span>
                                                        </div>
                                                    </CommandItem>
                                                );
                                            })}
                                        </CommandGroup>
                                    </>
                                )}
                            </CommandList>
                        </Command>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange && onOpenChange(false)}
                        disabled={mutation.isPending}
                    >
                        Hủy
                    </Button>
                    <Button onClick={handleSubmit} disabled={mutation.isPending || selectedUserIds.length === 0}>
                        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Thêm nhân viên
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
