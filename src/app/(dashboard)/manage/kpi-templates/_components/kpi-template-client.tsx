"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getKPITemplates, KPITemplateClientSafe } from "@/actions/kpi-template.actions";
import { columns } from "./columns";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import type { ActionResponse } from "@/lib/auth-helper";

const KPITemplateForm = lazy(() => import("./kpi-template-form").then(mod => ({ default: mod.KPITemplateForm })));

export const KPITemplateClient = () => {
    const [searchTerm, setSearchTerm] = useState("");

    const { data, isLoading, isError, error, refetch } = useQuery<ActionResponse<KPITemplateClientSafe[]>>({
        queryKey: ["kpiTemplates"],
        queryFn: getKPITemplates,
        retry: 1,
        staleTime: 30000,
    });

    if (isError) {
        return (
            <ErrorState
                title="Lỗi khi tải dữ liệu mẫu KPI"
                error={error}
                onRetry={refetch}
            />
        );
    }

    const templates = data?.data || [];
    const filteredTemplates = templates.filter(template =>
        template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        template.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader
                heading="Quản lý Mẫu KPI"
                text="Thư viện các chỉ số đánh giá hiệu quả công việc."
            >
                <Suspense fallback={<Button disabled>Đang tải...</Button>}>
                    <KPITemplateForm mode="create">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Tạo mới
                        </Button>
                    </KPITemplateForm>
                </Suspense>
            </PageHeader>

            <div className="flex items-center justify-between">
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Tìm kiếm mẫu KPI..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8"
                    />
                </div>
            </div>

            <DataTable columns={columns} data={filteredTemplates} searchKey="name" />
        </div>
    );
};
