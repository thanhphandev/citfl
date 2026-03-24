"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowUpDown,
    ChevronDown,
    ChevronUp,
    ExternalLink,
    MoreHorizontal,
    Search,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { AssignmentClientSafe } from "@/actions/assignment.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// ============================================================================
// TYPES
// ============================================================================

type SortKey = "title" | "progress" | "endDate" | "status";
type SortOrder = "asc" | "desc";

interface KPITableProps {
    assignments: AssignmentClientSafe[];
}

// ============================================================================
// CONSTANTS
// ============================================================================

const STATUS_BADGES: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    "not-started": { label: "Chưa bắt đầu", variant: "secondary" },
    "in-progress": { label: "Đang thực hiện", variant: "default" },
    "completed": { label: "Hoàn thành", variant: "outline" },
    "overdue": { label: "Quá hạn", variant: "destructive" },
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function KPITable({ assignments }: KPITableProps) {
    const router = useRouter();
    const [search, setSearch] = useState("");
    const [sortKey, setSortKey] = useState<SortKey>("endDate");
    const [sortOrder, setSortOrder] = useState<SortOrder>("asc");

    // Filter and sort
    const filteredAssignments = useMemo(() => {
        let result = [...assignments];

        // Search
        if (search) {
            const term = search.toLowerCase();
            result = result.filter(
                (a) =>
                    a.title.toLowerCase().includes(term) ||
                    a.kpiTemplateCode?.toLowerCase().includes(term) ||
                    a.kpiTemplateName?.toLowerCase().includes(term)
            );
        }

        // Sort
        result.sort((a, b) => {
            let compare = 0;
            switch (sortKey) {
                case "title":
                    compare = a.title.localeCompare(b.title);
                    break;
                case "progress":
                    compare = a.progress - b.progress;
                    break;
                case "endDate":
                    compare = new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
                    break;
                case "status":
                    compare = a.status.localeCompare(b.status);
                    break;
            }
            return sortOrder === "asc" ? compare : -compare;
        });

        return result;
    }, [assignments, search, sortKey, sortOrder]);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortOrder("asc");
        }
    };

    const SortIcon = ({ column }: { column: SortKey }) => {
        if (sortKey !== column) return <ArrowUpDown className="w-4 h-4 opacity-50" />;
        return sortOrder === "asc" ? (
            <ChevronUp className="w-4 h-4" />
        ) : (
            <ChevronDown className="w-4 h-4" />
        );
    };

    return (
        <div className="space-y-4">
            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    placeholder="Tìm kiếm trong bảng..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Table */}
            <div className="rounded-xl border bg-card overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                            <TableHead className="w-[40%]">
                                <Button
                                    variant="ghost"
                                    onClick={() => handleSort("title")}
                                    className="-ml-3 h-8 gap-2"
                                >
                                    KPI
                                    <SortIcon column="title" />
                                </Button>
                            </TableHead>
                            <TableHead className="w-[20%]">
                                <Button
                                    variant="ghost"
                                    onClick={() => handleSort("progress")}
                                    className="-ml-3 h-8 gap-2"
                                >
                                    Tiến độ
                                    <SortIcon column="progress" />
                                </Button>
                            </TableHead>
                            <TableHead>Người thực hiện</TableHead>
                            <TableHead>
                                <Button
                                    variant="ghost"
                                    onClick={() => handleSort("endDate")}
                                    className="-ml-3 h-8 gap-2"
                                >
                                    Hạn chót
                                    <SortIcon column="endDate" />
                                </Button>
                            </TableHead>
                            <TableHead>
                                <Button
                                    variant="ghost"
                                    onClick={() => handleSort("status")}
                                    className="-ml-3 h-8 gap-2"
                                >
                                    Trạng thái
                                    <SortIcon column="status" />
                                </Button>
                            </TableHead>
                            <TableHead className="w-[50px]" />
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <AnimatePresence mode="popLayout">
                            {filteredAssignments.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                        Không tìm thấy phân công nào
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAssignments.map((assignment, index) => (
                                    <motion.tr
                                        key={assignment._id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ delay: index * 0.02 }}
                                        className={cn(
                                            "group cursor-pointer border-b",
                                            "hover:bg-muted/50 transition-colors"
                                        )}
                                        onClick={() => router.push(`/manage/kpi/${assignment._id}`)}
                                    >
                                        <TableCell>
                                            <div>
                                                <p className="font-medium text-sm group-hover:text-primary transition-colors">
                                                    {assignment.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground font-mono">
                                                    {assignment.kpiTemplateCode}
                                                </p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1.5 w-32">
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-muted-foreground">
                                                        {assignment.currentValue}/{assignment.targetValue}
                                                    </span>
                                                    <span className="font-medium">{assignment.progress}%</span>
                                                </div>
                                                <Progress
                                                    value={assignment.progress}
                                                    className={cn(
                                                        "h-1.5",
                                                        assignment.progress >= 100 && "[&>div]:bg-emerald-500"
                                                    )}
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {assignment.assigneeNames && assignment.assigneeNames.length > 0 ? (
                                                <div className="flex -space-x-2">
                                                    {assignment.assigneeNames.slice(0, 4).map((name, i) => (
                                                        <Avatar key={i} className="w-7 h-7 border-2 border-background">
                                                            <AvatarFallback className="text-[10px] bg-primary/10">
                                                                {name.split(" ").pop()?.charAt(0).toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    ))}
                                                    {assignment.assigneeNames.length > 4 && (
                                                        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium border-2 border-background">
                                                            +{assignment.assigneeNames.length - 4}
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-muted-foreground">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm">
                                                {format(new Date(assignment.endDate), "dd/MM/yyyy", { locale: vi })}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={STATUS_BADGES[assignment.status]?.variant || "outline"}>
                                                {STATUS_BADGES[assignment.status]?.label || assignment.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <MoreHorizontal className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.push(`/manage/kpi/${assignment._id}`);
                                                    }}>
                                                        <ExternalLink className="w-4 h-4 mr-2" />
                                                        Xem chi tiết
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.push(`/manage/kpi/${assignment._id}/edit`);
                                                    }}>
                                                        Chỉnh sửa
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem className="text-destructive" onClick={(e) => e.stopPropagation()}>
                                                        Xóa
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </motion.tr>
                                ))
                            )}
                        </AnimatePresence>
                    </TableBody>
                </Table>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Hiển thị {filteredAssignments.length} / {assignments.length} phân công</span>
            </div>
        </div>
    );
}
