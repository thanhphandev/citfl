"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Edit, MoreHorizontal, Trash, Loader2, Users } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DepartmentForm } from "./department-form";
import { AddMemberDialog } from "./add-member-dialog";
import { deleteDepartment } from "@/actions/department.actions";
import type { DepartmentClientSafe } from "@/types/department";

interface CellActionProps {
  data: DepartmentClientSafe;
}

export const CellAction: React.FC<CellActionProps> = ({ data }) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const queryClient = useQueryClient();

  const { mutate: performDelete } = useMutation({
    mutationFn: async () => {
      setIsDeleting(true);
      const result = await deleteDepartment(data._id);

      if (!result.success) {
        throw new Error(result.error || "Lỗi không xác định");
      }
      return result.data;
    },
    onSuccess: () => {
      toast.success(`Đã xóa phòng ban "${data.name}"`);
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["departmentsList"] });
      setIsAlertOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Xóa thất bại. Vui lòng thử lại.");
    },
    onSettled: () => {
      setIsDeleting(false);
    },
  });

  return (
    <>
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Mở menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Hành động</DropdownMenuLabel>

            {/* Nút Edit (Trigger cho Form) */}
            <DepartmentForm
              mode="update"
              department={data}
            >
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Edit className="mr-2 h-4 w-4" /> Sửa
              </DropdownMenuItem>
            </DepartmentForm>

            {/* Nút Add Member (Trigger cho Dialog) */}
            <AddMemberDialog
              departmentId={data._id}
              departmentName={data.name}
              open={isAddMemberOpen}
              onOpenChange={setIsAddMemberOpen}
            >
              <DropdownMenuItem onSelect={(e) => {
                e.preventDefault();
                setIsAddMemberOpen(true);
              }}>
                <Users className="mr-2 h-4 w-4" /> Thêm nhân viên
              </DropdownMenuItem>
            </AddMemberDialog>

            {/* Nút Delete (Trigger cho Alert) */}
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                <Trash className="mr-2 h-4 w-4" /> Xóa
              </DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Nội dung Alert Dialog */}
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn có chắc chắn muốn xóa?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể hoàn tác. Thao tác này sẽ xóa vĩnh viễn phòng ban
              <strong className="px-1">{data.name}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => performDelete()}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Tiếp tục xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};