"use client";

import { useState } from "react";
import { MoreHorizontal, Edit, Trash, KeyRound, Ban, Check } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
} from "@/components/ui/alert-dialog";
import { UserClientSafe } from "@/types/user";
import { deleteUser, toggleUserBan } from "@/actions/user.actions";
import { UserForm } from "./user-form";
import { ResetPasswordDialog } from "./reset-password-dialog";

interface CellActionProps {
  data: UserClientSafe;
}

export function CellAction({ data }: CellActionProps) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openResetPassword, setOpenResetPassword] = useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => deleteUser(data._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      toast.success("Đã xóa người dùng thành công");
      setOpenDelete(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Không thể xóa người dùng");
    },
  });

  const toggleBanMutation = useMutation({
    mutationFn: () => toggleUserBan(data._id, !data.banned),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success(
        data.banned
          ? "Đã mở khóa người dùng thành công"
          : "Đã khóa người dùng thành công"
      );
    },
    onError: (error: Error) => {
      toast.error(error.message || "Không thể thay đổi trạng thái người dùng");
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const handleToggleBan = () => {
    toggleBanMutation.mutate();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Mở menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setOpenEdit(true)}>
            <Edit className="mr-2 h-4 w-4" />
            Chỉnh sửa
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenResetPassword(true)}>
            <KeyRound className="mr-2 h-4 w-4" />
            Đặt lại mật khẩu
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleToggleBan}>
            {data.banned ? (
              <>
                <Check className="mr-2 h-4 w-4" />
                Mở khóa
              </>
            ) : (
              <>
                <Ban className="mr-2 h-4 w-4" />
                Khóa tài khoản
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOpenDelete(true)}>
            <Trash className="mr-2 h-4 w-4" />
            Xóa
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UserForm
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        initialData={data}
      />

      <ResetPasswordDialog
        open={openResetPassword}
        onClose={() => setOpenResetPassword(false)}
        userId={data._id}
        userName={data.name}
      />

      <AlertDialog open={openDelete} onOpenChange={setOpenDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa người dùng <strong>{data.name}</strong> (
              {data.email})? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
