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
  DropdownMenuSeparator,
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
import { deleteUser, unbanUser } from "@/actions/user.actions";
import { UserForm } from "./user-form";
import { ResetPasswordDialog } from "./reset-password-dialog";
import { BanUserDialog } from "./ban-user-dialog";

interface CellActionProps {
  data: UserClientSafe;
}

export function CellAction({ data }: CellActionProps) {
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openResetPassword, setOpenResetPassword] = useState(false);
  const [openBan, setOpenBan] = useState(false);
  const [openUnban, setOpenUnban] = useState(false);
  const queryClient = useQueryClient();

  // Delete mutation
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

  // Unban mutation
  const unbanMutation = useMutation({
    mutationFn: () => unbanUser(data._id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Đã mở khóa tài khoản thành công");
      setOpenUnban(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Không thể mở khóa tài khoản");
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const handleUnban = () => {
    unbanMutation.mutate();
  };

  // Format ban expiry date for display
  const formatBanExpiry = () => {
    if (!data.banExpires) return "vĩnh viễn";
    const expiryDate = new Date(data.banExpires);
    return expiryDate.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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

          <DropdownMenuSeparator />

          {data.banned ? (
            <DropdownMenuItem onClick={() => setOpenUnban(true)}>
              <Check className="mr-2 h-4 w-4 text-green-600" />
              <span className="text-green-600">Mở khóa</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => setOpenBan(true)}>
              <Ban className="mr-2 h-4 w-4 text-orange-600" />
              <span className="text-orange-600">Khóa tài khoản</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setOpenDelete(true)}
            className="text-destructive focus:text-destructive"
          >
            <Trash className="mr-2 h-4 w-4" />
            Xóa
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit User Dialog */}
      <UserForm
        open={openEdit}
        onClose={() => setOpenEdit(false)}
        initialData={data}
      />

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        open={openResetPassword}
        onClose={() => setOpenResetPassword(false)}
        userId={data._id}
        userName={data.name}
      />

      {/* Ban User Dialog */}
      <BanUserDialog
        open={openBan}
        onClose={() => setOpenBan(false)}
        userId={data._id}
        userName={data.name}
      />

      {/* Unban Confirmation Dialog */}
      <AlertDialog open={openUnban} onOpenChange={setOpenUnban}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận mở khóa</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                Bạn có chắc chắn muốn mở khóa tài khoản của{" "}
                <strong>{data.name}</strong> ({data.email})?
              </p>
              {data.banReason && (
                <span className="text-sm text-muted-foreground">
                  <strong>Lý do bị khóa:</strong> {data.banReason}
                </span>
              )}
              {data.banExpires && (
                <span className="text-sm text-muted-foreground">
                  <strong>Hết hạn khóa:</strong> {formatBanExpiry()}
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUnban}
              disabled={unbanMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
            >
              {unbanMutation.isPending ? "Đang xử lý..." : "Mở khóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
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
