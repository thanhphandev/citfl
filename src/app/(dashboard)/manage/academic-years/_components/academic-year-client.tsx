"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAcademicYears, AcademicYearClientSafe } from "@/actions/academic-year.actions";
import { columns } from "./columns";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import type { ActionResponse } from "@/lib/auth-helper";

const AcademicYearForm = lazy(() => import("./academic-year-form").then(mod => ({ default: mod.AcademicYearForm })));

export const AcademicYearClient = () => {
    const [searchTerm, setSearchTerm] = useState("");

    const { data, isLoading, isError, error, refetch } = useQuery<ActionResponse<AcademicYearClientSafe[]>>({
        queryKey: ["academicYears"],
        queryFn: getAcademicYears,
        retry: 1,
        staleTime: 30000,
    });

    if (isError) {
        return (
            <ErrorState
                title="Lỗi khi tải dữ liệu niên khóa"
                error={error}
                onRetry={refetch}
            />
        );
    }

    const years = data?.data || [];
    const filteredYears = years.filter(year =>
        year.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader
                heading="Quản lý Niên khóa"
                text="Thiết lập các mốc thời gian cho năm học."
            >
                <Suspense fallback={<Button disabled>Đang tải...</Button>}>
                    <AcademicYearForm mode="create">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Tạo mới
                        </Button>
                    </AcademicYearForm>
                </Suspense>
            </PageHeader>

            <div className="flex items-center justify-between">
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Tìm kiếm niên khóa..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8"
                    />
                </div>
            </div>

            <DataTable columns={columns} data={filteredYears} searchKey="name" />
        </div>
    );
};
