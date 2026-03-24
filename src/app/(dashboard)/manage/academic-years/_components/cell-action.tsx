"use client";

import { useState } from "react";
import { Edit, MoreHorizontal, Trash } from "lucide-react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AlertModal } from "@/components/shared/alert-modal";
import { deleteAcademicYear, AcademicYearClientSafe } from "@/actions/academic-year.actions";
import { AcademicYearForm } from "./academic-year-form";

interface CellActionProps {
    data: AcademicYearClientSafe;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async (id: string) => {
            const result = await deleteAcademicYear(id);
            if (!result.success) throw new Error(result.error);
            return result.data;
        },
        onSuccess: () => {
            toast.success("Đã xóa niên khóa.");
            queryClient.invalidateQueries({ queryKey: ["academicYears"] });
            setOpen(false);
        },
        onError: (error: Error) => {
            toast.error(error.message || "Không thể xóa niên khóa.");
        },
        onSettled: () => setLoading(false)
    });

    const onConfirm = () => {
        setLoading(true);
        mutation.mutate(data._id);
    };

    return (
        <>
            <AlertModal
                isOpen={open}
                onClose={() => setOpen(false)}
                onConfirm={onConfirm}
                loading={loading}
                title="Bạn có chắc chắn muốn xóa?"
                description="Hành động này không thể hoàn tác."
            />

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Mở menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Tác vụ</DropdownMenuLabel>

                    <AcademicYearForm mode="update" academicYear={data}>
                        <div
                            className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent"
                            role="menuitem"
                        >
                            <Edit className="mr-2 h-4 w-4" /> Chỉnh sửa
                        </div>
                    </AcademicYearForm>

                    <DropdownMenuItem onClick={() => setOpen(true)} className="text-red-600 focus:text-red-600">
                        <Trash className="mr-2 h-4 w-4" /> Xóa
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
};
