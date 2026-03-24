"use client";

import { Building2, User, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CellAction } from "./cell-action";
import type { DepartmentClientSafe } from "@/types/department";

interface DepartmentCardProps {
  department: DepartmentClientSafe;
}

/**
 * Card view for a single department
 * Displays department info in a card layout
 */
export function DepartmentCard({ department }: DepartmentCardProps) {
  return (
    <Card className="relative hover:shadow-md hover:border-primary/50 transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate">{department.name}</h3>
            <Badge variant="secondary" className="mt-1">
              {department.code}
            </Badge>
          </div>
          <CellAction data={department} />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Parent Department */}
        {department.parentName && (
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-muted-foreground text-xs">Đơn vị cấp trên:</span>
              <p className="truncate">{department.parentName}</p>
            </div>
          </div>
        )}

        {/* Department Head */}
        {department.headName && (
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-muted-foreground text-xs">Trưởng phòng:</span>
              <p className="truncate">{department.headName}</p>
            </div>
          </div>
        )}

        {/* Description */}
        {department.description && (
          <div className="text-sm">
            <p className="text-muted-foreground text-xs">Mô tả:</p>
            <p className="line-clamp-2 mt-1">{department.description}</p>
          </div>
        )}

        {/* Created Date */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t">
          <Calendar className="h-4 w-4 shrink-0" />
          <span className="text-xs">
            Ngày tạo: {new Date(department.createdAt).toLocaleDateString("vi-VN", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
            })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
