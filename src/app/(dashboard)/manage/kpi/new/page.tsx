import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getDepartments } from "@/actions/department.actions";
import { getAcademicYears } from "@/actions/academic-year.actions";
import { getKPITemplates } from "@/actions/kpi-template.actions";
import { Button } from "@/components/ui/button";
import { AssignmentCreateForm } from "./_components/assignment-create-form";

export const metadata: Metadata = {
    title: "Tạo phân công mới | KPI",
    description: "Tạo phân công KPI mới cho nhân viên.",
};

export default async function CreateAssignmentPage() {
    const [departmentsResult, yearsResult, templatesResult] = await Promise.all([
        getDepartments(),
        getAcademicYears(),
        getKPITemplates(),
    ]);

    const departments = departmentsResult.success ? departmentsResult.data : [];
    const academicYears = yearsResult.success ? yearsResult.data : [];
    const templates = templatesResult.success ? templatesResult.data : [];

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
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Tạo phân công mới</h1>
                <p className="text-muted-foreground mt-2">
                    Chọn mẫu KPI và giao cho nhân viên thực hiện.
                </p>
            </div>

            {/* Form */}
            <div className="max-w-3xl">
                <AssignmentCreateForm
                    departments={departments || []}
                    academicYears={academicYears || []}
                    templates={templates || []}
                />
            </div>
        </div>
    );
}
