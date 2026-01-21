"use client";

import { ColumnDef } from "@tanstack/react-table";
import { UserClientSafe } from "@/types/user";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { CellAction } from "./cell-action";
import { ROLE_LABELS } from "@/constants/roles";
import { format } from "date-fns";
import Image from "next/image";

export const columns: ColumnDef<UserClientSafe>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Chọn tất cả"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Chọn dòng"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Họ và tên",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        {row.original.image && (
          <Image
            src={row.original.image}
            alt={row.original.name}
            width={400}
            height={400}
            className="h-8 w-8 rounded-full object-cover"
          />
        )}
        <span className="font-medium">{row.original.name}</span>
      </div>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span>{row.original.email}</span>
        {row.original.emailVerified && (
          <Badge variant="secondary" className="text-xs">
            Đã xác thực
          </Badge>
        )}
      </div>
    ),
  },
  {
    accessorKey: "departmentName",
    header: "Đơn vị",
    cell: ({ row }) => (
      <div>
        {row.original.departmentName ? (
          <div className="flex flex-col">
            <span className="font-medium">{row.original.departmentName}</span>
            {row.original.departmentCode && (
              <span className="text-xs text-muted-foreground">
                {row.original.departmentCode}
              </span>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">Chưa có</span>
        )}
      </div>
    ),
  },
  {
    accessorKey: "role",
    header: "Vai trò",
    cell: ({ row }) => {
      const role = row.original.role;
      const roleLabel = ROLE_LABELS[role] || role;

      const roleColors: Record<string, string> = {
        admin: "destructive",
        manager: "default",
        staff: "secondary",
      };

      return (
        <Badge variant={roleColors[role] as "default" | "secondary" | "destructive" | "outline"}>
          {roleLabel}
        </Badge>
      );
    },
  },
  {
    accessorKey: "banned",
    header: "Trạng thái",
    cell: ({ row }) => (
      <Badge variant={row.original.banned ? "destructive" : "outline"}>
        {row.original.banned ? "Đã khóa" : "Hoạt động"}
      </Badge>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tạo",
    cell: ({ row }) => {
      try {
        return format(new Date(row.original.createdAt), "dd/MM/yyyy HH:mm");
      } catch {
        return row.original.createdAt;
      }
    },
  },
  {
    id: "actions",
    header: "Thao tác",
    cell: ({ row }) => <CellAction data={row.original} />,
  },
];
