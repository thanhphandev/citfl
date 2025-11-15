"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, AlertCircle, LayoutGrid, Table as TableIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getDepartments } from "@/actions/department.actions";
import { columns } from "./columns";
import { DataTable } from "@/components/shared/data-table";
import { DepartmentForm } from "./department-form";
import { DepartmentCard } from "./department-card";
import { DepartmentSkeleton, DepartmentCardSkeleton } from "./department-skeleton";
import type { ActionResponse } from "@/lib/auth-helper";
import type { DepartmentClientSafe } from "@/types/department";

type ViewMode = "table" | "card";

/**
 * Client component for department management
 * Handles data fetching and displays departments in table or card view
 */
export const DepartmentClient = () => {
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  
  const { data, isLoading, isError, error } = useQuery<ActionResponse<DepartmentClientSafe[]>>({
    queryKey: ["departments"],
    queryFn: getDepartments,
    retry: 1,
    staleTime: 30000, // 30 seconds
  });

  if (isLoading) {
    return viewMode === "table" ? <DepartmentSkeleton /> : <DepartmentCardSkeleton />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold mb-2">Lỗi khi tải dữ liệu</h3>
        <p className="text-muted-foreground">
          {error instanceof Error ? error.message : 'Đã xảy ra lỗi không xác định'}
        </p>
      </div>
    );
  }

  if (!data || !data.success) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground">
          Không thể tải danh sách phòng ban. Vui lòng thử lại sau.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Quản lý Phòng Ban</h1>
          <p className="text-muted-foreground mt-1">
            Danh sách tất cả phòng ban trong hệ thống.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
            <TabsList>
              <TabsTrigger value="table" className="gap-2">
                <TableIcon className="h-4 w-4" />
                Bảng
              </TabsTrigger>
              <TabsTrigger value="card" className="gap-2">
                <LayoutGrid className="h-4 w-4" />
                Card
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <DepartmentForm mode="create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tạo mới
            </Button>
          </DepartmentForm>
        </div>
      </div>
      
      {viewMode === "table" ? (
        <DataTable columns={columns} data={data.data ?? []} searchKey="name" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.data?.map((department) => (
            <DepartmentCard key={department._id} department={department} />
          ))}
          {data.data?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              Chưa có phòng ban nào
            </div>
          )}
        </div>
      )}
    </div>
  );
};