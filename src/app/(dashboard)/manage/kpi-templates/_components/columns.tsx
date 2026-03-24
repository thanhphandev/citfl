"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Checkbox } from "@/components/ui/checkbox";
import type { KPITemplateClientSafe } from "@/actions/kpi-template.actions";
import { Badge } from "@/components/ui/badge";

export const columns: ColumnDef<KPITemplateClientSafe>[] = [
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
        header: "Tên chỉ số",
        cell: ({ row }) => (
            <div>
                <div className="font-medium">{row.original.name}</div>
                <div className="text-xs text-muted-foreground">{row.original.code}</div>
            </div>
        )
    },
    {
        accessorKey: "categoryName",
        header: "Danh mục",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                {row.original.categoryColor && (
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: row.original.categoryColor }} />
                )}
                <span>{row.original.categoryName || "-"}</span>
            </div>
        )
    },
    {
        accessorKey: "frequency",
        header: "Tần suất",
        cell: ({ row }) => {
            const map: Record<string, string> = {
                "daily": "Hàng ngày",
                "monthly": "Hàng tháng",
                "quarterly": "Hàng quý",
                "yearly": "Hàng năm",
                "event": "Sự kiện",
                "on-demand": "Yêu cầu"
            };
            return map[row.original.frequency] || row.original.frequency;
        }
    },
    {
        accessorKey: "targetValue",
        header: "Mục tiêu",
        cell: ({ row }) => row.original.isQuantitative ? `${row.original.targetValue} ${row.original.unit}` : "Định tính",
    },
    {
        accessorKey: "academicYearName",
        header: "Niên khóa",
        cell: ({ row }) => row.original.academicYearName ? <Badge variant="secondary">{row.original.academicYearName}</Badge> : "-",
    },
    {
        id: "actions",
        cell: ({ row }) => <CellAction data={row.original} />,
    },
];
