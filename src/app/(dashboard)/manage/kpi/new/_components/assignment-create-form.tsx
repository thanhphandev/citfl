"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
    Loader2,
    CalendarIcon,
    Users,
    Building2,
    Check,
    ChevronsUpDown,
    GripVertical,
    Search,
    X,
    UserPlus,
    UserMinus,
    ArrowRight,
    ArrowLeft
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
    defaultDropAnimationSideEffects,
    DragOverlay as DragOverlayPrimitive
} from "@dnd-kit/core";

import { cn } from "@/lib/utils";
import { assignmentSchema, AssignmentFormValues } from "@/lib/validations/assignment.schema";
import { createAssignment } from "@/actions/assignment.actions";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";

import type { DepartmentClientSafe } from "@/types/department";
import type { AcademicYearClientSafe } from "@/actions/academic-year.actions";
import type { KPITemplateClientSafe } from "@/actions/kpi-template.actions";

interface AssignmentCreateFormProps {
    departments: DepartmentClientSafe[];
    academicYears: AcademicYearClientSafe[];
    templates: KPITemplateClientSafe[];
}

const frequencyOptions = [
    { value: "daily", label: "Hàng ngày" },
    { value: "monthly", label: "Hàng tháng" },
    { value: "quarterly", label: "Hàng quý" },
    { value: "yearly", label: "Hàng năm" },
    { value: "event", label: "Theo sự kiện" },
    { value: "on-demand", label: "Khi cần" },
];

export function AssignmentCreateForm({ departments, academicYears, templates }: AssignmentCreateFormProps) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [assignMode, setAssignMode] = useState<"individual" | "department">("individual");
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [templateOpen, setTemplateOpen] = useState(false);
    // Drag and drop state
    const [activeId, setActiveId] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    const form = useForm<AssignmentFormValues>({
        resolver: zodResolver(assignmentSchema),
        defaultValues: {
            title: "",
            kpiTemplateId: "",
            academicYearId: "",
            departmentId: "",
            assigneeIds: [],
            targetValue: 0,
            unit: "",
            startDate: new Date(),
            endDate: new Date(),
            frequency: "monthly",
        },
    });

    const watchDepartmentId = form.watch("departmentId");
    const watchTemplateId = form.watch("kpiTemplateId");

    // Fetch users when department changes
    const { data: usersData, isLoading: isLoadingUsers } = useQuery({
        queryKey: ["users", watchDepartmentId],
        queryFn: () => getUsers({ departmentId: watchDepartmentId }),
        enabled: !!watchDepartmentId,
    });
    const users = usersData?.data || [];

    // Auto-fill from template
    useEffect(() => {
        if (watchTemplateId) {
            const template = templates.find((t) => t._id === watchTemplateId);
            if (template) {
                form.setValue("title", template.name);
                form.setValue("targetValue", template.targetValue || 0);
                form.setValue("unit", template.unit);
                form.setValue("frequency", template.frequency as AssignmentFormValues["frequency"]);
            }
        }
    }, [watchTemplateId, templates, form]);

    // Update form when users selection changes
    useEffect(() => {
        form.setValue("assigneeIds", selectedUsers);
    }, [selectedUsers, form]);

    // Derived lists for Drag and Drop
    const availableUsers = users.filter((u) => !selectedUsers.includes(u._id) &&
        (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || u.email.includes(searchTerm.toLowerCase()))
    );
    const selectedUserObjects = users.filter((u) => selectedUsers.includes(u._id));

    const handleSelectAll = () => {
        const allUserIds = users.map((u) => u._id);
        setSelectedUsers(allUserIds);
    };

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
            const result = await createAssignment(values);
            if (!result.success) throw new Error(result.error);
            return result.data;
        },
        onSuccess: () => {
            toast.success("Tạo phân công thành công!");
            router.push("/manage/kpi");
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <Card className="border-none shadow-md overflow-hidden bg-gradient-to-br from-card to-secondary/10">
                    <CardHeader className="bg-muted/50 pb-8">
                        <CardTitle className="text-2xl text-primary">Tạo Phân Công KPI Mới</CardTitle>
                        <CardDescription>
                            Điền thông tin và kéo thả nhân viên để phân công.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="-mt-4 space-y-6 p-6">
                        {/* 1. Basic Info */}
                        <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="kpiTemplateId"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>Mẫu KPI</FormLabel>
                                            <Popover open={templateOpen} onOpenChange={setTemplateOpen}>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            className={cn("justify-between w-full shadow-sm hover:shadow-md transition-all", !field.value && "text-muted-foreground")}
                                                        >
                                                            {field.value
                                                                ? templates.find((t) => t._id === field.value)?.name
                                                                : "Chọn mẫu KPI..."}
                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-[400px] p-0" align="start">
                                                    <Command>
                                                        <CommandInput placeholder="Tìm mẫu..." />
                                                        <CommandList>
                                                            <CommandEmpty>Không có mẫu.</CommandEmpty>
                                                            <CommandGroup>
                                                                {templates.map((template) => (
                                                                    <CommandItem
                                                                        key={template._id}
                                                                        value={template.name}
                                                                        onSelect={() => {
                                                                            form.setValue("kpiTemplateId", template._id);
                                                                            setTemplateOpen(false);
                                                                        }}
                                                                    >
                                                                        <Check className={cn("mr-2 h-4 w-4", template._id === field.value ? "opacity-100" : "opacity-0")} />
                                                                        {template.name}
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tiêu đề</FormLabel>
                                            <FormControl>
                                                <Input {...field} placeholder="VD: Đạt Doanh Số Q1" className="shadow-sm focus-visible:ring-primary/20" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="departmentId"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Phòng ban</FormLabel>
                                                <Select
                                                    onValueChange={(val) => {
                                                        field.onChange(val);
                                                        setSelectedUsers([]);
                                                    }}
                                                    value={field.value}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger className="shadow-sm">
                                                            <SelectValue placeholder="Chọn phòng ban" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {departments.map((dept) => (
                                                            <SelectItem key={dept._id} value={dept._id}>{dept.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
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
                                                        <SelectTrigger className="shadow-sm">
                                                            <SelectValue placeholder="Chọn niên khóa" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {academicYears.map((year) => (
                                                            <SelectItem key={year._id} value={year._id}>{year.name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="space-y-4 rounded-xl border p-4 bg-background/50 shadow-sm">
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="targetValue"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Mục tiêu</FormLabel>
                                                <FormControl>
                                                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} className="font-mono" />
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
                                                    <Input {...field} placeholder="VD: Tỷ đồng" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <FormField
                                    control={form.control}
                                    name="frequency"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tần suất báo cáo</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {frequencyOptions.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-2 gap-4 pt-1">
                                    <FormField
                                        control={form.control}
                                        name="startDate"
                                        render={({ field }) => (
                                            <FormItem className="flex flex-col">
                                                <FormLabel className="text-xs text-muted-foreground">Bắt đầu</FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button variant="outline" className={cn("pl-3 text-left font-normal text-sm h-9", !field.value && "text-muted-foreground")}>
                                                                {field.value ? format(field.value, "dd/MM/yyyy") : "Chọn ngày"}
                                                                <CalendarIcon className="ml-auto h-3 w-3 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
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
                                                <FormLabel className="text-xs text-muted-foreground">Kết thúc</FormLabel>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <FormControl>
                                                            <Button variant="outline" className={cn("pl-3 text-left font-normal text-sm h-9", !field.value && "text-muted-foreground")}>
                                                                {field.value ? format(field.value, "dd/MM/yyyy") : "Chọn ngày"}
                                                                <CalendarIcon className="ml-auto h-3 w-3 opacity-50" />
                                                            </Button>
                                                        </FormControl>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0" align="start">
                                                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                                    </PopoverContent>
                                                </Popover>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. Assignee Configuration (Drag and Drop) */}
                        <div className="space-y-4 pt-4 border-t">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <h3 className="text-lg font-medium">Người thực hiện</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Kéo thả nhân viên vào vùng bên phải để phân công.
                                    </p>
                                </div>
                                <Tabs value={assignMode} onValueChange={(v) => setAssignMode(v as any)} className="w-[300px]">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="individual">Kéo thả cá nhân</TabsTrigger>
                                        <TabsTrigger value="department">Toàn bộ phòng ban</TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </div>

                            {!watchDepartmentId ? (
                                <div className="p-8 text-center border-2 border-dashed rounded-xl bg-muted/20">
                                    <Building2 className="w-10 h-10 mx-auto text-muted-foreground mb-3 opacity-50" />
                                    <h4 className="font-medium text-lg">Chưa chọn phòng ban</h4>
                                    <p className="text-muted-foreground">Vui lòng chọn phòng ban ở trên để hiển thị danh sách nhân viên.</p>
                                </div>
                            ) : (
                                <div className="relative min-h-[400px]">
                                    {assignMode === "department" && (
                                        <div className="absolute inset-0 z-10 bg-background/95 backdrop-blur-sm flex flex-col items-center justify-center border rounded-xl animate-in fade-in zoom-in-95 duration-200">
                                            <div className="bg-primary/5 p-6 rounded-full mb-4 ring-4 ring-primary/10">
                                                <Building2 className="w-12 h-12 text-primary" />
                                            </div>
                                            <h3 className="text-xl font-bold mb-2">Phân công cho cả phòng ban</h3>
                                            <p className="text-muted-foreground max-w-sm text-center mb-6">
                                                Tất cả {users.length} nhân viên trong phòng ban <strong>{departments.find(d => d._id === watchDepartmentId)?.name}</strong> sẽ được nhận KPI này.
                                            </p>
                                            <Button size="lg" onClick={() => {
                                                handleSelectAll();
                                                setAssignMode("individual");
                                                toast.success(`Đã chọn tất cả ${users.length} nhân viên`);
                                            }}>
                                                <Check className="w-5 h-5 mr-2" />
                                                Xác nhận chọn tất cả
                                            </Button>
                                        </div>
                                    )}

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
                                                        <span className="font-medium text-sm">Nhân viên ({availableUsers.length})</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        {/* Quick Actions for Source */}
                                                        {availableUsers.length > 0 && (
                                                            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={handleMoveToSelected} title="Chọn các nhân viên đang hiển thị">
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
                                                            <p className="text-sm">Không còn nhân viên nào</p>
                                                            {searchTerm && <Button variant="link" size="sm" onClick={() => setSearchTerm("")} className="h-auto p-0 mt-1">Xóa tìm kiếm</Button>}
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
                                                        <Button size="xs" variant="ghost" onClick={handleClearAll} className="h-7 text-destructive hover:text-destructive hover:bg-destructive/10">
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
                            )}
                            <FormField
                                control={form.control}
                                name="assigneeIds"
                                render={() => <FormMessage />}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Footer Actions */}
                <div className="flex justify-end gap-3 sticky bottom-4 z-50 bg-background/80 backdrop-blur-md p-4 border rounded-xl shadow-lg ring-1 ring-border/50">
                    <Button type="button" variant="outline" onClick={() => router.back()} className="hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30">
                        Hủy bỏ
                    </Button>
                    <Button type="submit" disabled={mutation.isPending || selectedUsers.length === 0} className="px-8 shadow-lg shadow-primary/20">
                        {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
                        Tạo phân công ({selectedUsers.length})
                    </Button>
                </div>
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
