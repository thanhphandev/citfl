"use client";

import { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
// Client component for KPI page management
import { motion, AnimatePresence } from "framer-motion";
import { LayoutGrid, List, Filter, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { AssignmentClientSafe } from "@/actions/assignment.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { KPIBoard } from "./kpi-board";
import { KPITable } from "./kpi-table";
import type { DepartmentClientSafe } from "@/types/department";
import type { AcademicYearClientSafe } from "@/actions/academic-year.actions";

interface KPIPageClientProps {
    assignments: AssignmentClientSafe[];
    departments: DepartmentClientSafe[];
    academicYears: AcademicYearClientSafe[];
    initialView?: "board" | "table";
    initialDepartment?: string;
    initialYear?: string;
}

export function KPIPageClient({
    assignments,
    departments,
    academicYears,
    initialView = "board",
    initialDepartment,
    initialYear,
}: KPIPageClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [viewMode, setViewMode] = useState<"board" | "table">(initialView);
    const [searchTerm, setSearchTerm] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState(initialDepartment || "all");
    const [yearFilter, setYearFilter] = useState(initialYear || "all");

    // Update URL when filters change
    const updateFilters = (updates: { view?: string; department?: string; year?: string }) => {
        const params = new URLSearchParams(searchParams.toString());

        if (updates.view) params.set("view", updates.view);
        if (updates.department) {
            if (updates.department === "all") {
                params.delete("department");
            } else {
                params.set("department", updates.department);
            }
        }
        if (updates.year) {
            if (updates.year === "all") {
                params.delete("year");
            } else {
                params.set("year", updates.year);
            }
        }

        router.push(`${pathname}?${params.toString()}`, { scroll: false });
    };

    const handleViewChange = (view: "board" | "table") => {
        setViewMode(view);
        updateFilters({ view });
    };

    const handleDepartmentChange = (value: string) => {
        setDepartmentFilter(value);
        updateFilters({ department: value });
    };

    const handleYearChange = (value: string) => {
        setYearFilter(value);
        updateFilters({ year: value });
    };

    // Client-side search filter
    const filteredAssignments = searchTerm
        ? assignments.filter(
            (a) =>
                a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                a.kpiTemplateCode?.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : assignments;

    // Stats
    const stats = {
        total: assignments.length,
        completed: assignments.filter((a) => a.status === "completed").length,
        inProgress: assignments.filter((a) => a.status === "in-progress").length,
        overdue: assignments.filter((a) => a.status === "overdue").length,
    };

    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    label="Tổng phân công"
                    value={stats.total}
                    color="bg-gradient-to-br from-violet-500/20 to-purple-500/10"
                />
                <StatCard
                    label="Đang thực hiện"
                    value={stats.inProgress}
                    color="bg-gradient-to-br from-blue-500/20 to-cyan-500/10"
                />
                <StatCard
                    label="Hoàn thành"
                    value={stats.completed}
                    color="bg-gradient-to-br from-emerald-500/20 to-green-500/10"
                />
                <StatCard
                    label="Quá hạn"
                    value={stats.overdue}
                    color="bg-gradient-to-br from-red-500/20 to-orange-500/10"
                    alert={stats.overdue > 0}
                />
            </div>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                <div className="flex flex-wrap gap-3 items-center">
                    {/* Search */}
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Tìm kiếm KPI..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 bg-background"
                        />
                    </div>

                    {/* Department Filter */}
                    <Select value={departmentFilter} onValueChange={handleDepartmentChange}>
                        <SelectTrigger className="w-[180px] bg-background">
                            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                            <SelectValue placeholder="Phòng ban" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tất cả phòng ban</SelectItem>
                            {departments.map((dept) => (
                                <SelectItem key={dept._id} value={dept._id}>
                                    {dept.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Year Filter */}
                    <Select value={yearFilter} onValueChange={handleYearChange}>
                        <SelectTrigger className="w-[180px] bg-background">
                            <SelectValue placeholder="Niên khóa" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tất cả niên khóa</SelectItem>
                            {academicYears.map((year) => (
                                <SelectItem key={year._id} value={year._id}>
                                    {year.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* View Toggle */}
                <Tabs value={viewMode} onValueChange={(v) => handleViewChange(v as "board" | "table")}>
                    <TabsList className="bg-muted/50">
                        <TabsTrigger value="board" className="gap-2 data-[state=active]:bg-background">
                            <LayoutGrid className="w-4 h-4" />
                            Kanban
                        </TabsTrigger>
                        <TabsTrigger value="table" className="gap-2 data-[state=active]:bg-background">
                            <List className="w-4 h-4" />
                            Bảng
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={viewMode}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {viewMode === "board" ? (
                        <KPIBoard assignments={filteredAssignments} />
                    ) : (
                        <KPITable assignments={filteredAssignments} />
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

// ============================================================================
// STAT CARD
// ============================================================================

interface StatCardProps {
    label: string;
    value: number;
    color: string;
    alert?: boolean;
}

function StatCard({ label, value, color, alert }: StatCardProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "relative overflow-hidden rounded-xl border p-4",
                color
            )}
        >
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className={cn(
                "text-3xl font-bold mt-1 tabular-nums",
                alert && "text-red-600 dark:text-red-400"
            )}>
                {value}
            </p>
            {alert && value > 0 && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse"
                />
            )}
        </motion.div>
    );
}
