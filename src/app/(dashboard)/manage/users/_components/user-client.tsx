"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, AlertCircle, Upload, LayoutGrid, Table as TableIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/shared/data-table";
import { columns } from "./columns";
import { UserCard } from "./user-card";
import { UserSkeleton, UserCardSkeleton } from "./user-skeleton";
import { getUsers } from "@/actions/user.actions";
import type { UserClientSafe } from "@/types/user";

// Dynamic imports for heavy modal components
const UserForm = lazy(() => import("./user-form").then(mod => ({ default: mod.UserForm })));
const BulkImportDialog = lazy(() => import("./bulk-import-dialog").then(mod => ({ default: mod.BulkImportDialog })));

type ViewMode = "table" | "card";

export function UserClient() {
  const [openForm, setOpenForm] = useState(false);
  const [openImport, setOpenImport] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  const { data: usersData, isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: () => getUsers(),
  });

  if (isLoading) {
    return viewMode === "table" ? <UserSkeleton /> : <UserCardSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error instanceof Error ? error.message : "Có lỗi xảy ra khi tải dữ liệu"}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
            <TabsList>
              <TabsTrigger value="table">
                <TableIcon className="h-4 w-4 mr-2" />
                Bảng
              </TabsTrigger>
              <TabsTrigger value="card">
                <LayoutGrid className="h-4 w-4 mr-2" />
                Thẻ
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" onClick={() => setOpenImport(true)}>
            <Upload className="mr-2 h-4 w-4" />
            Nhập file
          </Button>
          <Button onClick={() => setOpenForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Thêm mới
          </Button>
        </div>
      </div>

      {viewMode === "table" ? (
        <DataTable columns={columns} data={usersData?.data ?? []} searchKey="name" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {usersData?.data?.map((user: UserClientSafe) => (
            <UserCard key={user._id} user={user} />
          ))}
          {usersData?.data?.length === 0 && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              Hiện không có người dùng nào trong hệ thống.
            </div>
          )}
        </div>
      )}

      <UserForm open={openForm} onClose={() => setOpenForm(false)} />
      <BulkImportDialog open={openImport} onClose={() => setOpenImport(false)} />
    </div>
  );
}
