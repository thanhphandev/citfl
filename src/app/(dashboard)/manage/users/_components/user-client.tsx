"use client";

import { useState, lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Upload, Users, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getUsers } from "@/actions/user.actions";
import { columns } from "./columns";
import { DataTable } from "@/components/shared/data-table";
import { UserCard } from "./user-card";
import { UserSkeleton, UserCardSkeleton } from "./user-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { ViewToggle } from "@/components/shared/view-toggle";
import { ErrorState } from "@/components/shared/error-state";
import type { UserClientSafe } from "@/types/user";

// Dynamic imports for heavy modal components
const UserForm = lazy(() => import("./user-form").then(mod => ({ default: mod.UserForm })));
const BulkImportDialog = lazy(() => import("./bulk-import-dialog").then(mod => ({ default: mod.BulkImportDialog })));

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

export function UserClient() {
  const [openForm, setOpenForm] = useState(false);
  const [openImport, setOpenImport] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const searchParams = useSearchParams();
  const viewMode = (searchParams.get("view") as "table" | "card") || "table";

  const { data: usersData, isLoading, error, refetch } = useQuery({
    queryKey: ["users"],
    queryFn: () => getUsers(),
    staleTime: 30000,
  });

  if (isLoading) {
    return viewMode === "table" ? <UserSkeleton /> : <UserCardSkeleton />;
  }

  if (error) {
    return (
      <ErrorState
        title="Đã xảy ra lỗi khi tải danh sách người dùng"
        error={error}
        onRetry={refetch}
      />
    );
  }

  const users = usersData?.data || [];
  const filteredUsers = users.filter((user: UserClientSafe) =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        heading="Quản lý Người dùng"
        text="Quản lý danh sách người dùng và tài khoản trong hệ thống."
      >
        <div className="flex items-center gap-2">
          <Suspense fallback={<Button variant="outline" disabled>...</Button>}>
            <Button variant="outline" onClick={() => setOpenImport(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Nhập file
            </Button>
          </Suspense>

          <Suspense fallback={<Button disabled>...</Button>}>
            <Button onClick={() => setOpenForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm mới
            </Button>
          </Suspense>
        </div>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm người dùng..."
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
            <DataTable columns={columns} data={filteredUsers} searchKey="name" />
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
            {filteredUsers.map((user: UserClientSafe) => (
              <motion.div key={user._id} variants={itemVariants}>
                <UserCard user={user} />
              </motion.div>
            ))}
            {filteredUsers.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-center text-muted-foreground bg-muted/20 rounded-lg border-2 border-dashed">
                <Users className="h-12 w-12 mb-4 opacity-50" />
                <h3 className="text-lg font-medium">Không tìm thấy người dùng</h3>
                <p>Thử thay đổi từ khóa tìm kiếm hoặc thêm người dùng mới.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <Suspense>
        <UserForm open={openForm} onClose={() => setOpenForm(false)} />
        <BulkImportDialog open={openImport} onClose={() => setOpenImport(false)} />
      </Suspense>
    </div>
  );
}
