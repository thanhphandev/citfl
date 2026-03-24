"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategories, CategoryClientSafe } from "@/actions/category.actions";
import { columns } from "./columns";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/error-state";
import type { ActionResponse } from "@/lib/auth-helper";
// import { CategoryForm } from "./category-form"; // Lazy load this

const CategoryForm = lazy(() => import("./category-form").then(mod => ({ default: mod.CategoryForm })));

export const CategoryClient = () => {
    const [searchTerm, setSearchTerm] = useState("");

    const { data, isLoading, isError, error, refetch } = useQuery<ActionResponse<CategoryClientSafe[]>>({
        queryKey: ["categories"],
        queryFn: getCategories,
        retry: 1,
        staleTime: 30000,
    });

    if (isError) {
        return (
            <ErrorState
                title="Lỗi khi tải danh mục"
                error={error}
                onRetry={refetch}
            />
        );
    }

    // Loading state handled by DataTable or Skeleton if needed, specifically for entire page structure
    // For simplicity, passing loading state to table or showing partial

    const categories = data?.data || [];
    const filteredCategories = categories.filter(cat =>
        cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader
                heading="Quản lý Danh mục"
                text="Phân loại KPI và các nhóm chỉ số."
            >
                <Suspense fallback={<Button disabled>Đang tải...</Button>}>
                    <CategoryForm mode="create">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Tạo mới
                        </Button>
                    </CategoryForm>
                </Suspense>
            </PageHeader>

            <div className="flex items-center justify-between">
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Tìm kiếm danh mục..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8"
                    />
                </div>
            </div>

            <DataTable columns={columns} data={filteredCategories} searchKey="name" />
        </div>
    );
};
