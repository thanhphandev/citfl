"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Checkbox } from "@/components/ui/checkbox";
import type { DepartmentClientSafe } from "@/types/department";

/**
 * Column definitions for department table
 * Uses DepartmentClientSafe type for proper typing
 */
export const columns: ColumnDef<DepartmentClientSafe>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Chọn tất cả"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Chọn hàng"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "name",
    header: "Tên phòng ban",
  },
  {
    accessorKey: "code",
    header: "Mã",
  },
  {
    accessorKey: "parentName",
    header: "Đơn vị cấp trên",
    cell: ({ row }) => row.original.parentName ?? "-",
  },
  {
    accessorKey: "headName",
    header: "Trưởng phòng",
    cell: ({ row }) => row.original.headName ?? "-",
  },
  {
    accessorKey: "createdAt",
    header: "Ngày tạo",
    cell: ({ row }) => {
      const date = new Date(row.original.createdAt);
      return date.toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
    },
  },
  {
    id: "actions",
    cell: ({ row }) => <CellAction data={row.original} />,
    enableSorting: false,
    enableHiding: false,
  },
];