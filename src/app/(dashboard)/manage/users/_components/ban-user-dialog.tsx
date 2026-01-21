"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { banUser } from "@/actions/user.actions";

interface BanUserDialogProps {
    open: boolean;
    onClose: () => void;
    userId: string;
    userName: string;
}

// Predefined ban duration options (in seconds)
const BAN_DURATION_OPTIONS = [
    { label: "Vĩnh viễn", value: "permanent" },
    { label: "1 giờ", value: String(60 * 60) },
    { label: "24 giờ", value: String(60 * 60 * 24) },
    { label: "7 ngày", value: String(60 * 60 * 24 * 7) },
    { label: "30 ngày", value: String(60 * 60 * 24 * 30) },
    { label: "90 ngày", value: String(60 * 60 * 24 * 90) },
] as const;

export function BanUserDialog({
    open,
    onClose,
    userId,
    userName,
}: BanUserDialogProps) {
    const [banReason, setBanReason] = useState("");
    const [banDuration, setBanDuration] = useState<string>("permanent");
    const queryClient = useQueryClient();

    const banMutation = useMutation({
        mutationFn: () => {
            const banExpiresIn = banDuration === "permanent"
                ? undefined
                : parseInt(banDuration, 10);

            return banUser({
                userId,
                banReason: banReason.trim() || undefined,
                banExpiresIn,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["users"] });
            toast.success("Đã khóa tài khoản thành công");
            handleClose();
        },
        onError: (error: Error) => {
            toast.error(error.message || "Không thể khóa tài khoản");
        },
    });

    const handleClose = () => {
        setBanReason("");
        setBanDuration("permanent");
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        banMutation.mutate();
    };

    return (
        <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Khóa tài khoản</DialogTitle>
                        <DialogDescription>
                            Khóa tài khoản của <strong>{userName}</strong>. Người dùng sẽ không
                            thể đăng nhập và tất cả phiên làm việc sẽ bị thu hồi.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="banReason">Lý do khóa (tùy chọn)</Label>
                            <Textarea
                                id="banReason"
                                placeholder="Nhập lý do khóa tài khoản..."
                                value={banReason}
                                onChange={(e) => setBanReason(e.target.value)}
                                rows={3}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="banDuration">Thời hạn khóa</Label>
                            <Select value={banDuration} onValueChange={setBanDuration}>
                                <SelectTrigger id="banDuration">
                                    <SelectValue placeholder="Chọn thời hạn" />
                                </SelectTrigger>
                                <SelectContent>
                                    {BAN_DURATION_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={banMutation.isPending}
                        >
                            Hủy
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={banMutation.isPending}
                        >
                            {banMutation.isPending ? "Đang xử lý..." : "Khóa tài khoản"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
