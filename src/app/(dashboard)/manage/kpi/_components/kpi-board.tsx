"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import {
    Target,
    Calendar,
    Users,
    MoreHorizontal,
    ChevronRight,
    TrendingUp,
    Clock,
    AlertTriangle,
    CheckCircle2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { updateAssignmentStatus, AssignmentClientSafe } from "@/actions/assignment.actions";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// ============================================================================
// TYPES
// ============================================================================

type Status = "not-started" | "in-progress" | "completed" | "overdue";

interface KPIBoardProps {
    assignments: AssignmentClientSafe[];
}

// ============================================================================
// CONSTANTS
// ============================================================================

const STATUS_CONFIG: Record<Status, {
    label: string;
    color: string;
    bgColor: string;
    icon: React.ElementType;
    gradient: string;
}> = {
    "not-started": {
        label: "Chưa bắt đầu",
        color: "text-slate-600 dark:text-slate-400",
        bgColor: "bg-slate-100 dark:bg-slate-800",
        icon: Clock,
        gradient: "from-slate-500/20 to-slate-600/10",
    },
    "in-progress": {
        label: "Đang thực hiện",
        color: "text-blue-600 dark:text-blue-400",
        bgColor: "bg-blue-100 dark:bg-blue-900/30",
        icon: TrendingUp,
        gradient: "from-blue-500/20 to-blue-600/10",
    },
    "completed": {
        label: "Hoàn thành",
        color: "text-emerald-600 dark:text-emerald-400",
        bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
        icon: CheckCircle2,
        gradient: "from-emerald-500/20 to-emerald-600/10",
    },
    "overdue": {
        label: "Quá hạn",
        color: "text-red-600 dark:text-red-400",
        bgColor: "bg-red-100 dark:bg-red-900/30",
        icon: AlertTriangle,
        gradient: "from-red-500/20 to-red-600/10",
    },
};

const STATUSES: Status[] = ["not-started", "in-progress", "completed", "overdue"];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function KPIBoard({ assignments }: KPIBoardProps) {
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: Status }) => {
            const result = await updateAssignmentStatus(id, status);
            if (!result.success) throw new Error(result.error);
            return result.data;
        },
        onMutate: async ({ id, status }) => {
            // Optimistic update
            await queryClient.cancelQueries({ queryKey: ["assignments"] });
            const previous = queryClient.getQueryData(["assignments"]);
            queryClient.setQueryData(["assignments"], (old: { data: AssignmentClientSafe[] } | undefined) => {
                if (!old) return old;
                return {
                    ...old,
                    data: old.data.map((a) => a._id === id ? { ...a, status } : a),
                };
            });
            return { previous };
        },
        onError: (error: Error, _, context) => {
            queryClient.setQueryData(["assignments"], context?.previous);
            toast.error(error.message);
        },
        onSuccess: (_, { status }) => {
            toast.success(`Đã chuyển sang "${STATUS_CONFIG[status].label}"`);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["assignments"] });
        },
    });

    // Group assignments by status
    const groupedAssignments = useMemo(() => {
        const groups: Record<Status, AssignmentClientSafe[]> = {
            "not-started": [],
            "in-progress": [],
            "completed": [],
            "overdue": [],
        };
        assignments.forEach((a) => {
            const status = a.status as Status;
            if (groups[status]) {
                groups[status].push(a);
            }
        });
        return groups;
    }, [assignments]);

    // Native HTML5 Drag handlers
    const handleDragStart = useCallback((e: React.DragEvent, id: string) => {
        setDraggedId(id);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
        // Add visual feedback
        if (e.currentTarget instanceof HTMLElement) {
            e.currentTarget.style.opacity = "0.5";
        }
    }, []);

    const handleDragEnd = useCallback((e: React.DragEvent) => {
        setDraggedId(null);
        setDragOverColumn(null);
        if (e.currentTarget instanceof HTMLElement) {
            e.currentTarget.style.opacity = "1";
        }
    }, []);

    const handleDragOver = useCallback((e: React.DragEvent, status: Status) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setDragOverColumn(status);
    }, []);

    const handleDragLeave = useCallback(() => {
        setDragOverColumn(null);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent, targetStatus: Status) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain");
        const assignment = assignments.find((a) => a._id === id);

        if (assignment && assignment.status !== targetStatus) {
            mutation.mutate({ id, status: targetStatus });
        }

        setDraggedId(null);
        setDragOverColumn(null);
    }, [assignments, mutation]);

    return (
        <TooltipProvider>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {STATUSES.map((status) => (
                    <Column
                        key={status}
                        status={status}
                        assignments={groupedAssignments[status]}
                        isOver={dragOverColumn === status}
                        onDragOver={(e) => handleDragOver(e, status)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, status)}
                        onCardDragStart={handleDragStart}
                        onCardDragEnd={handleDragEnd}
                        draggedId={draggedId}
                    />
                ))}
            </div>
        </TooltipProvider>
    );
}

// ============================================================================
// COLUMN COMPONENT
// ============================================================================

interface ColumnProps {
    status: Status;
    assignments: AssignmentClientSafe[];
    isOver: boolean;
    onDragOver: (e: React.DragEvent) => void;
    onDragLeave: () => void;
    onDrop: (e: React.DragEvent) => void;
    onCardDragStart: (e: React.DragEvent, id: string) => void;
    onCardDragEnd: (e: React.DragEvent) => void;
    draggedId: string | null;
}

function Column({
    status,
    assignments,
    isOver,
    onDragOver,
    onDragLeave,
    onDrop,
    onCardDragStart,
    onCardDragEnd,
    draggedId,
}: ColumnProps) {
    const config = STATUS_CONFIG[status];
    const Icon = config.icon;

    return (
        <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={cn(
                "flex flex-col rounded-2xl border transition-all duration-300",
                "bg-gradient-to-b",
                config.gradient,
                isOver && "ring-2 ring-primary ring-offset-2 scale-[1.02] shadow-lg"
            )}
        >
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border/50">
                <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center",
                    config.bgColor
                )}>
                    <Icon className={cn("w-4 h-4", config.color)} />
                </div>
                <div className="flex-1">
                    <h3 className="font-semibold text-sm">{config.label}</h3>
                    <p className="text-xs text-muted-foreground">
                        {assignments.length} phân công
                    </p>
                </div>
            </div>

            {/* Cards */}
            <div className="p-3 flex-1 min-h-[250px] max-h-[calc(100vh-320px)] overflow-y-auto space-y-3">
                <AnimatePresence mode="popLayout">
                    {assignments.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={cn(
                                "flex flex-col items-center justify-center h-32",
                                "text-muted-foreground text-sm",
                                "border-2 border-dashed rounded-xl",
                                isOver && "border-primary bg-primary/5"
                            )}
                        >
                            <Target className="w-6 h-6 mb-2 opacity-50" />
                            <span>Kéo thả vào đây</span>
                        </motion.div>
                    ) : (
                        assignments.map((assignment, index) => (
                            <Card
                                key={assignment._id}
                                assignment={assignment}
                                index={index}
                                isDragging={draggedId === assignment._id}
                                onDragStart={(e) => onCardDragStart(e, assignment._id)}
                                onDragEnd={onCardDragEnd}
                            />
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

// ============================================================================
// CARD COMPONENT
// ============================================================================

interface CardProps {
    assignment: AssignmentClientSafe;
    index: number;
    isDragging: boolean;
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: (e: React.DragEvent) => void;
}

function Card({ assignment, index, isDragging, onDragStart, onDragEnd }: CardProps) {
    const router = useRouter();

    const daysLeft = Math.ceil(
        (new Date(assignment.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    const isOverdue = daysLeft < 0;
    const isUrgent = daysLeft >= 0 && daysLeft <= 3;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{
                type: "spring",
                stiffness: 500,
                damping: 30,
                delay: index * 0.03,
            }}
            draggable
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            className={cn(
                "group relative p-4 rounded-xl cursor-grab active:cursor-grabbing",
                "bg-card/80 backdrop-blur-sm border shadow-sm",
                "hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5",
                "transition-all duration-200",
                isDragging && "rotate-2 scale-105 shadow-xl"
            )}
        >
            {/* Quick Actions */}
            <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                            <MoreHorizontal className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => router.push(`/manage/kpi/${assignment._id}`)}>
                            Xem chi tiết
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/manage/kpi/${assignment._id}/edit`)}>
                            Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                            Xóa phân công
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Content */}
            <div className="space-y-3">
                {/* Title */}
                <div>
                    <p className="font-medium text-sm line-clamp-2 pr-8">
                        {assignment.title}
                    </p>
                    {assignment.kpiTemplateCode && (
                        <span className="text-[11px] text-muted-foreground font-mono">
                            {assignment.kpiTemplateCode}
                        </span>
                    )}
                </div>

                {/* Progress */}
                <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Tiến độ</span>
                        <span className="font-medium tabular-nums">
                            {assignment.currentValue}/{assignment.targetValue}
                            <span className="text-muted-foreground ml-1">{assignment.unit}</span>
                        </span>
                    </div>
                    <Progress
                        value={assignment.progress}
                        className={cn(
                            "h-1.5",
                            assignment.progress >= 100 && "[&>div]:bg-emerald-500",
                            isOverdue && assignment.progress < 100 && "[&>div]:bg-red-500"
                        )}
                    />
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between text-xs">
                    {/* Deadline */}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <div className={cn(
                                "flex items-center gap-1.5 px-2 py-1 rounded-full",
                                isOverdue && "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
                                isUrgent && !isOverdue && "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
                                !isOverdue && !isUrgent && "text-muted-foreground"
                            )}>
                                <Calendar className="w-3 h-3" />
                                {isOverdue ? (
                                    <span>Quá hạn {Math.abs(daysLeft)} ngày</span>
                                ) : daysLeft === 0 ? (
                                    <span>Hôm nay</span>
                                ) : (
                                    <span>Còn {daysLeft} ngày</span>
                                )}
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            Hạn: {format(new Date(assignment.endDate), "dd/MM/yyyy", { locale: vi })}
                        </TooltipContent>
                    </Tooltip>

                    {/* Assignees */}
                    {assignment.assigneeNames && assignment.assigneeNames.length > 0 && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className="flex -space-x-1.5">
                                    {assignment.assigneeNames.slice(0, 3).map((name, i) => (
                                        <Avatar key={i} className="w-6 h-6 border-2 border-card">
                                            <AvatarFallback className="text-[9px] bg-primary/10 text-primary">
                                                {name.split(" ").pop()?.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                    ))}
                                    {assignment.assigneeNames.length > 3 && (
                                        <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[9px] font-medium border-2 border-card">
                                            +{assignment.assigneeNames.length - 3}
                                        </div>
                                    )}
                                </div>
                            </TooltipTrigger>
                            <TooltipContent>
                                {assignment.assigneeNames.join(", ")}
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>
            </div>

            {/* Click to detail */}
            <button
                onClick={() => router.push(`/manage/kpi/${assignment._id}`)}
                className="absolute inset-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                aria-label={`Xem chi tiết: ${assignment.title}`}
            />
        </motion.div>
    );
}
