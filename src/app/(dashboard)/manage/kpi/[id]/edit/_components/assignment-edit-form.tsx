"use client";

import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
    Loader2,
    CalendarIcon,
    Users,
    Check,
    GripVertical,
    Search,
    X,
    UserPlus,
    ArrowRight
} from "lucide-react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import {
    DndContext,
    DragOverlay,
    useDraggable,
    useDroppable,
    DragStartEvent,
    DragEndEvent,
    PointerSensor,
    useSensor,
    useSensors,
    closestCenter,
} from "@dnd-kit/core";

import { cn } from "@/lib/utils";
import { assignmentSchema, AssignmentFormValues } from "@/lib/validations/assignment.schema";
import { updateAssignment, AssignmentClientSafe } from "@/actions/assignment.actions";
import { getUsers } from "@/actions/user.actions";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

import type { DepartmentClientSafe } from "@/types/department";
import type { AcademicYearClientSafe } from "@/actions/academic-year.actions";

interface AssignmentEditFormProps {
    initialData: AssignmentClientSafe;
    departments: DepartmentClientSafe[];
    academicYears: AcademicYearClientSafe[];
}

const frequencyOptions = [
    { value: "daily", label: "Hàng ngày" },
    { value: "monthly", label: "Hàng tháng" },
    { value: "quarterly", label: "Hàng quý" },
    { value: "yearly", label: "Hàng năm" },
    { value: "event", label: "Theo sự kiện" },
    { value: "on-demand", label: "Khi cần" },
];

export function AssignmentEditForm({ initialData, departments, academicYears }: AssignmentEditFormProps) {
    const router = useRouter();
    const [selectedUsers, setSelectedUsers] = useState<string[]>(initialData.assigneeIds || []);
    // Drag and drop state
    const [activeId, setActiveId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const form = useForm<AssignmentFormValues>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: {
            title: initialData.title,
            kpiTemplateId: initialData.kpiTemplateId,
            academicYearId: initialData.academicYearId,
            departmentId: initialData.departmentId,
            assigneeIds: initialData.assigneeIds,
            targetValue: initialData.targetValue,
            unit: initialData.unit,
            startDate: new Date(initialData.startDate),
            endDate: new Date(initialData.endDate),
            frequency: initialData.frequency as any,
        },
    });

    const departmentId = initialData.departmentId;

    // Fetch users for the department (which is fixed in edit mode)
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        queryKey: ["users", departmentId],
        queryFn: () => getUsers({ departmentId }),
        enabled: !!departmentId,
    });
    const users = usersData?.data || [];

    // Update form when users selection changes
    useEffect(() => {
        form.setValue("assigneeIds", selectedUsers, { shouldDirty: true });
    }, [selectedUsers, form]);

    // Derived lists for Drag and Drop
    const knownUsers = useMemo(() => {
        const map = new Map<string, any>();
        // Add initial assignees first
        initialData.assigneesFull?.forEach(u => map.set(u._id, u));
        // Add fetched users (they might have fresher data)
        users.forEach(u => map.set(u._id, u));
        return Array.from(map.values());
    }, [initialData.assigneesFull, users]);

    const availableUsers = users.filter((u) => !selectedUsers.includes(u._id) &&
        (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.includes(searchTerm.toLowerCase()))
    );

    // Use knownUsers to find selected user objects, ensuring we display assignees 
    // even if they are not in the current department fetch (users list)
    const selectedUserObjects = knownUsers.filter((u) => selectedUsers.includes(u._id));

    const handleClearAll = () => {
        setSelectedUsers([]);
    };

    const handleMoveToSelected = () => {
        const allUserIds = users.filter(u =>
            !selectedUsers.includes(u._id) &&
            (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.includes(searchTerm.toLowerCase()))
        ).map(u => u._id);
        setSelectedUsers(prev => [...prev, ...allUserIds]);
    };

    // Dnd Handlers
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        })
    );

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over) return;

        const userId = active.id as string;
        const isCurrentlySelected = selectedUsers.includes(userId);
        const droppedInSelected = over.id === "selected-zone";
        const droppedInAvailable = over.id === "available-zone";

        if (isCurrentlySelected && droppedInAvailable) {
            setSelectedUsers(prev => prev.filter(id => id !== userId));
        } else if (!isCurrentlySelected && droppedInSelected) {
            setSelectedUsers(prev => [...prev, userId]);
        }
    };

    const mutation = useMutation({
        mutationFn: async (values: AssignmentFormValues) => {
            const result = await updateAssignment(initialData._id, values);
            if (!result.success) throw new Error(result.error);
            return result.data;
        },
        onSuccess: () => {
            toast.success("Cập nhật phân công thành công!");
            router.push(`/manage/kpi/${initialData._id}`);
            router.refresh();
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const onSubmit = (values: AssignmentFormValues) => {
        mutation.mutate(values);
    };

    const activeUser = users.find(u => u._id === activeId);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">Chỉnh sửa Phân công</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Title */}
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tiêu đề</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Read-only Template Info */}
                        <div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg border">
                            Được tạo từ mẫu KPI: <span className="font-medium text-foreground">{initialData.kpiTemplateName || 'N/A'}</span> ({initialData.kpiTemplateCode})
                        </div>

                        {/* Department & Academic Year */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="departmentId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phòng ban</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value} disabled>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Chọn phòng ban..." />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {departments.map((dept) => (
                                                    <SelectItem key={dept._id} value={dept._id}>
                                                        {dept.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                        <p className="text-[0.8rem] text-muted-foreground">Không thể thay đổi phòng ban của phân công đang hoạt động.</p>
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="academicYearId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Niên khóa</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Chọn niên khóa..." />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {academicYears.map((year) => (
                                                    <SelectItem key={year._id} value={year._id}>
                                                        {year.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                                control={form.control}
                                name="targetValue"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Mục tiêu</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="number"
                                                {...field}
                                                onChange={(e) => field.onChange(Number(e.target.value))}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="unit"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Đơn vị</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="frequency"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tần suất</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {frequencyOptions.map((opt) => (
                                                    <SelectItem key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="startDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Ngày bắt đầu</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant="outline"
                                                        className={cn(
                                                            "pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? format(field.value, "dd/MM/yyyy") : "Chọn ngày"}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="endDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Ngày kết thúc</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant="outline"
                                                        className={cn(
                                                            "pl-3 text-left font-normal",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? format(field.value, "dd/MM/yyyy") : "Chọn ngày"}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* 2. Assignee Configuration (Drag and Drop) */}
                        <div className="space-y-4 pt-4 border-t">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <h3 className="text-lg font-medium">Người thực hiện</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Kéo thả để thêm hoặc bớt nhân viên.
                                    </p>
                                </div>
                            </div>

                            <div className="relative min-h-[400px]">
                                <DndContext
                                    sensors={sensors}
                                    onDragStart={handleDragStart}
                                    onDragEnd={handleDragEnd}
                                    collisionDetection={closestCenter}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-[500px]">
                                        {/* Source Column: Available */}
                                        <div className="flex flex-col h-full border rounded-xl bg-muted/10 overflow-hidden shadow-inner">
                                            <div className="p-3 border-b bg-background flex items-center justify-between sticky top-0 z-10">
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4 text-muted-foreground" />
                                                    <span className="font-medium text-sm">Chưa phân công ({availableUsers.length})</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {availableUsers.length > 0 && (
                                                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={handleMoveToSelected} title="Chọn tất cả danh sách dưới">
                                                            <ArrowRight className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="px-3 py-2 bg-background border-b">
                                                <div className="relative">
                                                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                                    <Input
                                                        placeholder="Tìm tên..."
                                                        className="pl-8 h-8 text-sm"
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <DroppableZone id="available-zone" className="flex-1 p-3 space-y-2 overflow-y-auto">
                                                {isLoadingUsers ? (
                                                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                                        <Loader2 className="w-6 h-6 animate-spin mb-2" />
                                                        <span className="text-xs">Đang tải...</span>
                                                    </div>
                                                ) : availableUsers.length === 0 ? (
                                                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center p-4">
                                                        <p className="text-sm">Không tìm thấy nhân viên nào</p>
                                                    </div>
                                                ) : (
                                                    availableUsers.map(user => (
                                                        <DraggableUser key={user._id} user={user} />
                                                    ))
                                                )}
                                            </DroppableZone>
                                        </div>

                                        {/* Target Column: Selected */}
                                        <div className="flex flex-col h-full border-2 border-primary/20 rounded-xl bg-primary/5 overflow-hidden shadow-inner">
                                            <div className="p-3 border-b bg-background/50 flex items-center justify-between sticky top-0 z-10">
                                                <div className="flex items-center gap-2">
                                                    <div className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                                                        {selectedUsers.length}
                                                    </div>
                                                    <span className="font-medium text-sm text-primary">Đã chọn</span>
                                                </div>
                                                {selectedUsers.length > 0 && (
                                                    <Button size="sm" variant="ghost" onClick={handleClearAll} className="h-7 text-destructive hover:text-destructive hover:bg-destructive/10">
                                                        <X className="w-3 h-3 mr-1" /> Bỏ chọn hết
                                                    </Button>
                                                )}
                                            </div>

                                            <DroppableZone id="selected-zone" className="flex-1 p-3 space-y-2 overflow-y-auto bg-background/50">
                                                {selectedUsers.length === 0 ? (
                                                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground border-2 border-dashed border-primary/10 rounded-lg m-2">
                                                        <UserPlus className="w-8 h-8 opacity-20 mb-2" />
                                                        <p className="text-sm font-medium opacity-50">Kéo nhân viên vào đây</p>
                                                    </div>
                                                ) : (
                                                    selectedUserObjects.map(user => (
                                                        <DraggableUser key={user._id} user={user} isSelected />
                                                    ))
                                                )}
                                            </DroppableZone>
                                        </div>
                                    </div>

                                    <DragOverlay>
                                        {activeUser ? (
                                            <UserCard user={activeUser} isOverlay />
                                        ) : null}
                                    </DragOverlay>
                                </DndContext>
                            </div>
                            <FormField
                                control={form.control}
                                name="assigneeIds"
                                render={() => <FormMessage />}
                            />
                        </div>


                        {/* Footer Actions */}
                        <div className="flex justify-end gap-3 sticky bottom-4 z-50 bg-background/80 backdrop-blur-md p-4 border rounded-xl shadow-lg ring-1 ring-border/50">
                            <Button type="button" variant="outline" onClick={() => router.back()} className="hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30">
                                Hủy bỏ
                            </Button>
                            <Button type="submit" disabled={mutation.isPending || selectedUsers.length === 0} className="px-8 shadow-lg shadow-primary/20">
                                {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                                Lưu Thay Đổi
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </form>
        </Form>
    );
}

// -- Helper Components --

function DroppableZone({ id, children, className }: { id: string, children: React.ReactNode, className?: string }) {
    const { setNodeRef, isOver } = useDroppable({ id });

    return (
        <div
            ref={setNodeRef}
            className={cn(
                className,
                "transition-colors duration-200",
                isOver && (id === "selected-zone" ? "bg-primary/10 ring-2 ring-primary ring-inset" : "bg-muted/30")
            )}
        >
            {children}
        </div>
    );
}

function DraggableUser({ user, isSelected = false }: { user: any, isSelected?: boolean }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: user._id,
        data: { user }
    });

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    if (isDragging) {
        return <div ref={setNodeRef} className="opacity-0 h-[60px]" />;
    }

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
            <UserCard user={user} isSelected={isSelected} />
        </div>
    );
}

function UserCard({ user, isSelected, isOverlay }: { user: any, isSelected?: boolean, isOverlay?: boolean }) {
    return (
        <div className={cn(
            "group flex items-center gap-3 p-3 rounded-lg border bg-card shadow-sm cursor-grab active:cursor-grabbing transition-all hover:shadow-md hover:border-primary/30",
            isSelected && "border-primary/30 bg-primary/5",
            isOverlay && "scale-105 shadow-xl ring-2 ring-primary rotate-2 z-50"
        )}>
            <div className="text-muted-foreground/30 group-hover:text-primary transition-colors">
                <GripVertical className="w-4 h-4" />
            </div>
            <Avatar className="w-9 h-9 border ring-2 ring-background">
                <AvatarFallback className={cn("text-xs font-bold", isSelected ? "bg-primary text-primary-foreground" : "")}>
                    {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate leading-none mb-1 text-foreground/90">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate font-mono">{user.email}</p>
            </div>
            {isSelected ? (
                <div className="text-primary animate-in fade-in zoom-in spin-in-180 duration-300">
                    <Check className="w-4 h-4" />
                </div>
            ) : (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground">
                    <UserPlus className="w-4 h-4" />
                </div>
            )}
        </div>
    );
}
