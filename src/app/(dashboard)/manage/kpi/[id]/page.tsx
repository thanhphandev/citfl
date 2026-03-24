import { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, GripVertical, MoreVertical, Pencil, Target, Trash2, Users } from "lucide-react";

import { getAssignmentById, deleteAssignment } from "@/actions/assignment.actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { DeleteAssignmentButton } from "./_components/delete-button";

interface PageProps {
    params: Promise<{
        id: string;
    }>;
}

export const metadata: Metadata = {
    title: "Chi tiết phân công | KPI",
    description: "Xem chi tiết phân công KPI",
};

export default async function AssignmentDetailPage({ params }: PageProps) {
    const { id } = await params;
    const result = await getAssignmentById(id);

    if (!result.success || !result.data) {
        notFound();
    }

    const assignment = result.data;

    return (
        <div className="flex-1 p-8 pt-6">
            {/* Back button */}
            <div className="mb-6">
                <Button variant="ghost" asChild className="gap-2 -ml-2">
                    <Link href="/manage/kpi">
                        <ArrowLeft className="w-4 h-4" />
                        Quay lại danh sách
                    </Link>
                </Button>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline" className="font-mono">
                            {assignment.kpiTemplateCode}
                        </Badge>
                        <Badge className={
                            assignment.status === 'completed' ? 'bg-green-500' :
                                assignment.status === 'overdue' ? 'bg-red-500' :
                                    assignment.status === 'in-progress' ? 'bg-blue-500' :
                                        'bg-slate-500'
                        }>
                            {assignment.status === 'completed' ? 'Hoàn thành' :
                                assignment.status === 'overdue' ? 'Quá hạn' :
                                    assignment.status === 'in-progress' ? 'Đang thực hiện' :
                                        'Chưa bắt đầu'}
                        </Badge>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">{assignment.title}</h1>
                    <p className="text-muted-foreground mt-1">
                        Thuộc phòng ban <span className="font-medium text-foreground">{assignment.departmentName}</span> • Niên khóa <span className="font-medium text-foreground">{assignment.academicYearName}</span>
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" asChild>
                        <Link href={`/manage/kpi/${assignment._id}/edit`}>
                            <Pencil className="w-4 h-4 mr-2" />
                            Chỉnh sửa
                        </Link>
                    </Button>
                    <DeleteAssignmentButton id={assignment._id} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Tiến độ thực hiện</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-end justify-between">
                                    <div className="space-y-1">
                                        <p className="text-sm text-muted-foreground">Hiện tại</p>
                                        <p className="text-3xl font-bold">
                                            {assignment.currentValue.toLocaleString()}
                                            <span className="text-sm font-normal text-muted-foreground ml-1">
                                                / {assignment.targetValue.toLocaleString()} {assignment.unit}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-primary">{assignment.progress}%</p>
                                    </div>
                                </div>
                                <Progress value={assignment.progress} className="h-3" />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                    <span>Bắt đầu: {format(new Date(assignment.startDate), "dd/MM/yyyy")}</span>
                                    <span>Kết thúc: {format(new Date(assignment.endDate), "dd/MM/yyyy")}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Người thực hiện</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap gap-4">
                                {assignment.assigneeNames && assignment.assigneeNames.length > 0 ? (
                                    assignment.assigneeNames.map((name, index) => (
                                        <div key={index} className="flex items-center gap-3 p-3 border rounded-lg min-w-[200px]">
                                            <Avatar>
                                                <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-sm font-medium">{name}</p>
                                                <p className="text-xs text-muted-foreground">Người được giao</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground">Chưa có người thực hiện</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Thông tin chi tiết</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-3">
                                <Target className="w-4 h-4 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">Mục tiêu</p>
                                    <p className="text-sm text-muted-foreground">
                                        {assignment.targetValue} {assignment.unit}
                                    </p>
                                </div>
                            </div>
                            <Separator />
                            <div className="flex items-center gap-3">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">Thời gian</p>
                                    <p className="text-sm text-muted-foreground">
                                        {assignment.frequency === 'daily' ? 'Hàng ngày' :
                                            assignment.frequency === 'monthly' ? 'Hàng tháng' :
                                                assignment.frequency === 'quarterly' ? 'Hàng quý' :
                                                    assignment.frequency === 'yearly' ? 'Hàng năm' :
                                                        'Tùy chỉnh'}
                                    </p>
                                </div>
                            </div>
                            <Separator />
                            <div className="flex items-center gap-3">
                                <Users className="w-4 h-4 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">Người giao</p>
                                    <p className="text-sm text-muted-foreground">
                                        {assignment.assignerName}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

