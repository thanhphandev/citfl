"use client";

import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { motion } from "framer-motion";
import {
    Calendar,
    FileText,
    TrendingUp,
    Clock,
    CheckCircle2,
    AlertTriangle,
    ChevronRight,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { AssignmentClientSafe } from "@/actions/assignment.actions";

interface KPIProgressCardProps {
    assignment: AssignmentClientSafe;
    onReport: () => void;
}

const statusConfig = {
    "not-started": {
        label: "Chưa bắt đầu",
        icon: Clock,
        color: "text-slate-500",
        bgColor: "bg-slate-100 dark:bg-slate-800",
    },
    "in-progress": {
        label: "Đang thực hiện",
        icon: TrendingUp,
        color: "text-blue-500",
        bgColor: "bg-blue-100 dark:bg-blue-900",
    },
    completed: {
        label: "Hoàn thành",
        icon: CheckCircle2,
        color: "text-green-500",
        bgColor: "bg-green-100 dark:bg-green-900",
    },
    overdue: {
        label: "Quá hạn",
        icon: AlertTriangle,
        color: "text-red-500",
        bgColor: "bg-red-100 dark:bg-red-900",
    },
};

const frequencyLabels: Record<string, string> = {
    daily: "Hàng ngày",
    monthly: "Hàng tháng",
    quarterly: "Hàng quý",
    yearly: "Hàng năm",
    event: "Sự kiện",
    "on-demand": "Theo yêu cầu",
};

export function KPIProgressCard({ assignment, onReport }: KPIProgressCardProps) {
    const status = statusConfig[assignment.status];
    const StatusIcon = status.icon;
    const isOverdue = assignment.status === "overdue";
    const isCompleted = assignment.status === "completed";

    const daysLeft = Math.ceil(
        (new Date(assignment.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    return (
        <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card
                className={cn(
                    "relative overflow-hidden transition-all duration-300 hover:shadow-lg",
                    isOverdue && "border-red-300 dark:border-red-800",
                    isCompleted && "border-green-300 dark:border-green-800"
                )}
            >
                {/* Status indicator bar */}
                <div
                    className={cn(
                        "absolute top-0 left-0 right-0 h-1",
                        isCompleted && "bg-green-500",
                        isOverdue && "bg-red-500",
                        assignment.status === "in-progress" && "bg-blue-500",
                        assignment.status === "not-started" && "bg-slate-300"
                    )}
                />

                <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                            <CardTitle className="text-base line-clamp-2">
                                {assignment.title}
                            </CardTitle>
                            <CardDescription className="mt-1">
                                {assignment.kpiTemplateCode && (
                                    <span className="font-mono">{assignment.kpiTemplateCode}</span>
                                )}
                            </CardDescription>
                        </div>
                        <Badge className={cn("shrink-0", status.bgColor, status.color)}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    {/* Circular Progress */}
                    <div className="flex items-center gap-4">
                        <div className="relative w-16 h-16">
                            <svg className="w-full h-full -rotate-90">
                                <circle
                                    cx="32"
                                    cy="32"
                                    r="28"
                                    stroke="currentColor"
                                    strokeWidth="6"
                                    fill="none"
                                    className="text-muted/20"
                                />
                                <circle
                                    cx="32"
                                    cy="32"
                                    r="28"
                                    stroke="currentColor"
                                    strokeWidth="6"
                                    fill="none"
                                    strokeDasharray={`${assignment.progress * 1.76} 176`}
                                    strokeLinecap="round"
                                    className={cn(
                                        "transition-all duration-700",
                                        isCompleted && "text-green-500",
                                        isOverdue && "text-red-500",
                                        assignment.status === "in-progress" && "text-blue-500",
                                        assignment.status === "not-started" && "text-slate-400"
                                    )}
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-sm font-bold">{assignment.progress}%</span>
                            </div>
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-muted-foreground">Tiến độ</p>
                            <p className="text-lg font-semibold">
                                {assignment.currentValue} / {assignment.targetValue}
                                <span className="text-sm font-normal text-muted-foreground ml-1">
                                    {assignment.unit}
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Meta info */}
                    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {daysLeft > 0 ? (
                                <span>Còn {daysLeft} ngày</span>
                            ) : daysLeft === 0 ? (
                                <span className="text-orange-500 font-medium">Hôm nay</span>
                            ) : (
                                <span className="text-red-500 font-medium">
                                    Quá hạn {Math.abs(daysLeft)} ngày
                                </span>
                            )}
                        </div>
                        <Badge variant="outline" className="text-[10px]">
                            {frequencyLabels[assignment.frequency]}
                        </Badge>
                        {assignment.departmentName && (
                            <span className="truncate">{assignment.departmentName}</span>
                        )}
                    </div>
                </CardContent>

                <CardFooter className="pt-0">
                    <Button
                        onClick={onReport}
                        disabled={isCompleted}
                        className="w-full group"
                        variant={isOverdue ? "destructive" : "default"}
                    >
                        <FileText className="w-4 h-4 mr-2" />
                        Báo cáo tiến độ
                        <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
