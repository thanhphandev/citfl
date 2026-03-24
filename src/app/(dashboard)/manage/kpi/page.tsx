import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Plus, LayoutGrid, List, Filter, ChevronDown } from "lucide-react";

import { getAssignments } from "@/actions/assignment.actions";
import { getDepartments } from "@/actions/department.actions";
import { getAcademicYears } from "@/actions/academic-year.actions";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { KPIPageClient } from "./_components/kpi-page-client";

export const metadata: Metadata = {
    title: "Quản lý phân công KPI | Dashboard",
    description: "Phân công và theo dõi tiến độ KPI cho nhân viên và phòng ban.",
};

export default async function ManageKPIPage({
    searchParams,
}: {
    searchParams: Promise<{ view?: string; department?: string; year?: string }>;
}) {
    // Fetch data on server
    const { view, department, year } = await searchParams;
    const [assignmentsResult, departmentsResult, yearsResult] = await Promise.all([
        getAssignments({
            departmentId: department,
            academicYearId: year,
        }),
        getDepartments(),
        getAcademicYears(),
    ]);

    const assignments = assignmentsResult.success ? assignmentsResult.data : [];
    const departments = departmentsResult.success ? departmentsResult.data : [];
    const academicYears = yearsResult.success ? yearsResult.data : [];

    return (
        <div className="flex-1 space-y-6 p-8 pt-6">
            <PageHeader
                heading="Quản lý Phân công KPI"
                text="Phân công và theo dõi tiến độ KPI của nhân viên và phòng ban."
            >
                <Button asChild className="gap-2">
                    <Link href="/manage/kpi/new">
                        <Plus className="w-4 h-4" />
                        Phân công mới
                    </Link>
                </Button>
            </PageHeader>


            <Suspense fallback={<BoardSkeleton />}>
                <KPIPageClient
                    assignments={assignments || []}
                    departments={departments || []}
                    academicYears={academicYears || []}
                    initialView={(view as "board" | "table") || "board"}
                    initialDepartment={department}
                    initialYear={year}
                />
            </Suspense>
        </div>
    );
}

function BoardSkeleton() {
    return (
        <div className="space-y-6">
            <div className="flex gap-4">
                <Skeleton className="h-10 w-72" />
                <Skeleton className="h-10 w-44" />
                <Skeleton className="h-10 w-44" />
            </div>
            <div className="grid grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="space-y-3">
                        <Skeleton className="h-16 w-full rounded-xl" />
                        <Skeleton className="h-32 w-full rounded-xl" />
                        <Skeleton className="h-32 w-full rounded-xl" />
                    </div>
                ))}
            </div>
        </div>
    );
}
