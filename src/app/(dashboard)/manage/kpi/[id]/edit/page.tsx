import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getDepartments } from "@/actions/department.actions";
import { getAcademicYears } from "@/actions/academic-year.actions";
import { getAssignmentById } from "@/actions/assignment.actions";
import { Button } from "@/components/ui/button";
import { AssignmentEditForm } from "./_components/assignment-edit-form";

interface PageProps {
    params: Promise<{
        id: string;
    }>;
}

export const metadata: Metadata = {
    title: "Chỉnh sửa phân công | KPI",
    description: "Chỉnh sửa người thực hiện và mục tiêu KPI.",
};

export default async function EditAssignmentPage({ params }: PageProps) {
    const { id } = await params;
    const [assignmentResult, departmentsResult, yearsResult] = await Promise.all([
        getAssignmentById(id),
        getDepartments(),
        getAcademicYears(),
    ]);

    if (!assignmentResult.success || !assignmentResult.data) {
        notFound();
    }

    const assignment = assignmentResult.data;
    const departments = departmentsResult.success ? departmentsResult.data : [];
    const academicYears = yearsResult.success ? yearsResult.data : [];

    return (
        <div className="flex-1 p-8 pt-6">
            {/* Back button */}
            <div className="mb-6">
                <Button variant="ghost" asChild className="gap-2 -ml-2">
                    <Link href={`/manage/kpi/${id}`}>
                        <ArrowLeft className="w-4 h-4" />
                        Quay lại chi tiết
                    </Link>
                </Button>
            </div>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Chỉnh sửa phân công</h1>
                <p className="text-muted-foreground mt-2">
                    Cập nhật thông tin phân công KPI.
                </p>
            </div>

            {/* Form */}
            <div className="max-w-3xl">
                <AssignmentEditForm
                    initialData={assignment}
                    departments={departments || []}
                    academicYears={academicYears || []}
                />
            </div>
        </div>
    );
}
