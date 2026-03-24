"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
    Target,
    CheckCircle2,
    Clock,
    AlertTriangle,
    TrendingUp,
    Filter,
} from "lucide-react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyAssignments, AssignmentClientSafe } from "@/actions/assignment.actions";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { KPIProgressCard } from "./kpi-progress-card";
import type { ActionResponse } from "@/lib/auth-helper";

import { ReportDialog } from "./report-dialog";

type StatusFilter = "all" | "not-started" | "in-progress" | "completed" | "overdue";


const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.08 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.95 },
    show: { opacity: 1, y: 0, scale: 1 },
};

export function MyKPIClient() {
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [selectedAssignment, setSelectedAssignment] = useState<AssignmentClientSafe | null>(null);
    const [isReportOpen, setIsReportOpen] = useState(false);

    const { data, isLoading, isError, error, refetch } = useQuery<ActionResponse<AssignmentClientSafe[]>>({
        queryKey: ["myAssignments"],
        queryFn: getMyAssignments,
        retry: 1,
        staleTime: 30000,
    });

    if (isLoading) {
        return <MyKPISkeleton />;
    }

    if (isError) {
        return (
            <ErrorState
                title="Lỗi khi tải danh sách KPI"
                error={error}
                onRetry={refetch}
            />
        );
    }

    const assignments = data?.data || [];

    // Stats
    const stats = {
        total: assignments.length,
        completed: assignments.filter((a) => a.status === "completed").length,
        inProgress: assignments.filter((a) => a.status === "in-progress").length,
        overdue: assignments.filter((a) => a.status === "overdue").length,
        avgProgress: assignments.length > 0
            ? Math.round(assignments.reduce((sum, a) => sum + a.progress, 0) / assignments.length)
            : 0,
    };

    const filteredAssignments = statusFilter === "all"
        ? assignments
        : assignments.filter((a) => a.status === statusFilter);

    const handleReport = (assignment: AssignmentClientSafe) => {
        setSelectedAssignment(assignment);
        setIsReportOpen(true);
    };

    return (
        <div className="space-y-8">
            <PageHeader
                heading="KPI của tôi"
                text="Theo dõi và báo cáo tiến độ các KPI được giao."
            />

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard
                    icon={Target}
                    label="Tổng KPI"
                    value={stats.total}
                    color="text-blue-500"
                    bgColor="bg-blue-50 dark:bg-blue-950/30"
                />
                <StatCard
                    icon={CheckCircle2}
                    label="Hoàn thành"
                    value={stats.completed}
                    color="text-green-500"
                    bgColor="bg-green-50 dark:bg-green-950/30"
                />
                <StatCard
                    icon={Clock}
                    label="Đang thực hiện"
                    value={stats.inProgress}
                    color="text-orange-500"
                    bgColor="bg-orange-50 dark:bg-orange-950/30"
                />
                <StatCard
                    icon={AlertTriangle}
                    label="Quá hạn"
                    value={stats.overdue}
                    color="text-red-500"
                    bgColor="bg-red-50 dark:bg-red-950/30"
                />
            </div>

            {/* Average Progress */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-xl border bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 rounded-full bg-primary/10">
                            <TrendingUp className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Tiến độ trung bình</p>
                            <p className="text-3xl font-bold">{stats.avgProgress}%</p>
                        </div>
                    </div>
                    <div className="w-32 h-32 relative">
                        <svg className="w-full h-full -rotate-90">
                            <circle
                                cx="64"
                                cy="64"
                                r="56"
                                stroke="currentColor"
                                strokeWidth="12"
                                fill="none"
                                className="text-muted/20"
                            />
                            <circle
                                cx="64"
                                cy="64"
                                r="56"
                                stroke="currentColor"
                                strokeWidth="12"
                                fill="none"
                                strokeDasharray={`${stats.avgProgress * 3.52} 352`}
                                strokeLinecap="round"
                                className="text-primary transition-all duration-1000"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xl font-bold">{stats.avgProgress}%</span>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Filter */}
            <div className="flex items-center justify-between">
                <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                    <TabsList>
                        <TabsTrigger value="all">Tất cả ({stats.total})</TabsTrigger>
                        <TabsTrigger value="in-progress">Đang thực hiện ({stats.inProgress})</TabsTrigger>
                        <TabsTrigger value="overdue" className="text-red-500">Quá hạn ({stats.overdue})</TabsTrigger>
                        <TabsTrigger value="completed">Hoàn thành ({stats.completed})</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* KPI List */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={statusFilter}
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                    {filteredAssignments.length === 0 ? (
                        <motion.div
                            variants={itemVariants}
                            className="col-span-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground bg-muted/20 rounded-xl border-2 border-dashed"
                        >
                            <Target className="h-12 w-12 mb-4 opacity-50" />
                            <h3 className="text-lg font-medium">Không có KPI nào</h3>
                            <p>Bạn chưa được giao KPI nào trong danh mục này.</p>
                        </motion.div>
                    ) : (
                        filteredAssignments.map((assignment) => (
                            <motion.div key={assignment._id} variants={itemVariants}>
                                <KPIProgressCard
                                    assignment={assignment}
                                    onReport={() => handleReport(assignment)}
                                />
                            </motion.div>
                        ))
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Report Dialog */}
            <Suspense fallback={null}>
                {selectedAssignment && (
                    <ReportDialog
                        assignment={selectedAssignment}
                        open={isReportOpen}
                        onOpenChange={setIsReportOpen}
                    />
                )}
            </Suspense>
        </div>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
    color,
    bgColor,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: number;
    color: string;
    bgColor: string;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -4 }}
            className={`rounded-xl p-4 ${bgColor} border transition-all`}
        >
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-background/80 ${color}`}>
                    <Icon className="w-5 h-5" />
                </div>
                <div>
                    <p className="text-2xl font-bold">{value}</p>
                    <p className="text-xs text-muted-foreground">{label}</p>
                </div>
            </div>
        </motion.div>
    );
}

function MyKPISkeleton() {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-96" />
            </div>
            <div className="grid grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                    <Skeleton key={i} className="h-24 rounded-xl" />
                ))}
            </div>
            <Skeleton className="h-40 rounded-xl" />
            <div className="grid grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                    <Skeleton key={i} className="h-48 rounded-xl" />
                ))}
            </div>
        </div>
    );
}
