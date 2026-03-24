"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Boxes, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getDepartments } from "@/actions/department.actions";
import { columns } from "./columns";
import { DataTable } from "@/components/shared/data-table";
import { DepartmentCard } from "./department-card";
import { DepartmentSkeleton, DepartmentCardSkeleton } from "./department-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { ViewToggle } from "@/components/shared/view-toggle";
import { ErrorState } from "@/components/shared/error-state";
import type { ActionResponse } from "@/lib/auth-helper";
import type { DepartmentClientSafe } from "@/types/department";

const DepartmentForm = lazy(() => import("./department-form").then(mod => ({ default: mod.DepartmentForm })));

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export const DepartmentClient = () => {
  const searchParams = useSearchParams();
  const viewMode = (searchParams.get("view") as "table" | "card") || "table";
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery<ActionResponse<DepartmentClientSafe[]>>({
    queryKey: ["departments"],
    queryFn: getDepartments,
    retry: 1,
    staleTime: 30000,
  });

  if (isLoading) {
    return viewMode === "table" ? <DepartmentSkeleton /> : <DepartmentCardSkeleton />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Lỗi khi tải dữ liệu phòng ban"
        error={error}
        onRetry={refetch}
      />
    );
  }

  const departments = data?.data || [];
  const filteredDepartments = departments.filter(dept =>
    dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dept.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        heading="Quản lý Phòng Ban"
        text="Quản lý cơ cấu tổ chức và danh sách phòng ban trong hệ thống."
      >
        <Suspense fallback={<Button disabled>Đang tải...</Button>}>
          <DepartmentForm mode="create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tạo mới
            </Button>
          </DepartmentForm>
        </Suspense>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm phòng ban..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <ViewToggle defaultView="table" />
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "table" ? (
          <motion.div
            key="table"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <DataTable columns={columns} data={filteredDepartments} searchKey="name" />
          </motion.div>
        ) : (
          <motion.div
            key="card"
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {filteredDepartments.map((department) => (
              <motion.div key={department._id} variants={itemVariants}>
                <DepartmentCard department={department} />
              </motion.div>
            ))}
            {filteredDepartments.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground bg-muted/20 rounded-lg border-2 border-dashed">
                <Boxes className="h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium">Không tìm thấy phòng ban nào</h3>
                <p>Thử thay đổi từ khóa tìm kiếm hoặc tạo phòng ban mới.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};