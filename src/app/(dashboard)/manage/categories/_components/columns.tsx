"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Checkbox } from "@/components/ui/checkbox";
import type { CategoryClientSafe } from "@/actions/category.actions";
import { Badge } from "@/components/ui/badge";

export const columns: ColumnDef<CategoryClientSafe>[] = [
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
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
        header: "Tên danh mục",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <div
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: row.original.color }}
                    title={row.original.color}
                />
                <span className="font-medium">{row.original.name}</span>
            </div>
        )
    },
    {
        accessorKey: "category",
        header: "Mã (Slug)",
        cell: ({ row }) => <Badge variant="outline">{row.original.category}</Badge>
    },
    {
        accessorKey: "description",
        header: "Mô tả",
        cell: ({ row }) => <span className="text-muted-foreground truncate max-w-[300px] block" title={row.original.description}>{row.original.description || "-"}</span>,
    },
    {
        accessorKey: "createdAt",
        header: "Ngày tạo",
        cell: ({ row }) => {
            const date = new Date(row.original.createdAt);
            return date.toLocaleDateString("vi-VN");
        },
    },
    {
        id: "actions",
        cell: ({ row }) => <CellAction data={row.original} />,
    },
];
