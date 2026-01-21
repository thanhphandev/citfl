"use client";

import { Mail, Building2, Calendar } from "lucide-react";
import { format } from "date-fns";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserClientSafe } from "@/types/user";
import { ROLE_LABELS } from "@/constants/roles";
import { CellAction } from "./cell-action";
import Image from "next/image";

interface UserCardProps {
  user: UserClientSafe;
}

export function UserCard({ user }: UserCardProps) {
  const roleColors: Record<string, string> = {
    admin: "destructive",
    manager: "default",
    staff: "secondary",
  };

  return (
    <Card className="hover:shadow-md hover:border-primary/50 transition-all duration-300">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name}
              width={400}
              height={400}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-medium">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <CardTitle className="text-base font-semibold">{user.name}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant={roleColors[user.role] as "default" | "secondary" | "destructive" | "outline"}
                className="text-xs"
              >
                {ROLE_LABELS[user.role] || user.role}
              </Badge>
              <Badge variant={user.banned ? "destructive" : "outline"} className="text-xs">
                {user.banned ? "Đã khóa" : "Hoạt động"}
              </Badge>
            </div>
          </div>
        </div>
        <CellAction data={user} />
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <Mail className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{user.email}</span>
          {user.emailVerified && (
            <Badge variant="secondary" className="text-xs">
              Đã xác thực
            </Badge>
          )}
        </div>

        {user.departmentName && (
          <div className="flex items-center gap-2 text-sm">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <div className="flex flex-col">
              <span>{user.departmentName}</span>
              {user.departmentCode && (
                <span className="text-xs text-muted-foreground">{user.departmentCode}</span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            {format(new Date(user.createdAt), "dd/MM/yyyy HH:mm")}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
