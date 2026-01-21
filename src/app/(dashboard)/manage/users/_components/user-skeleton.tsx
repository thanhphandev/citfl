"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function UserSkeleton() {
  return (
    <div className="space-y-6">
      {/* Page Header Skeleton */}
      <div className="flex flex-col gap-4 pb-4 md:pb-8">
        <Skeleton className="h-5 w-48 mb-2" /> {/* Breadcrumbs */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <Skeleton className="h-8 w-64" /> {/* Title */}
            <Skeleton className="h-5 w-96" /> {/* Description */}
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-32" /> {/* Import Button */}
            <Skeleton className="h-10 w-32" /> {/* Create Button */}
          </div>
        </div>
      </div>

      {/* Controls Skeleton */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Skeleton className="h-10 w-full sm:w-72" /> {/* Search */}
        </div>
        <Skeleton className="h-10 w-[120px]" /> {/* View Toggle */}
      </div>

      {/* Table Skeleton */}
      <div className="rounded-md border">
        <div className="p-4">
          <div className="space-y-2">
            {/* Header row */}
            <div className="flex items-center gap-4 pb-2 border-b">
              <Skeleton className="h-4 w-4" />
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-4 w-[200px]" />
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-4 w-[100px]" />
              <Skeleton className="h-4 w-[100px]" />
              <Skeleton className="h-4 w-[120px]" />
              <Skeleton className="h-4 w-[80px]" />
            </div>

            {/* Data rows */}
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 py-2">
                <Skeleton className="h-4 w-4" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-[120px]" />
                </div>
                <Skeleton className="h-4 w-[180px]" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-[130px]" />
                  <Skeleton className="h-3 w-[80px]" />
                </div>
                <Skeleton className="h-5 w-[80px]" />
                <Skeleton className="h-5 w-[90px]" />
                <Skeleton className="h-4 w-[110px]" />
                <Skeleton className="h-8 w-8" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function UserCardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Page Header Skeleton */}
      <div className="flex flex-col gap-4 pb-4 md:pb-8">
        <Skeleton className="h-5 w-48 mb-2" /> {/* Breadcrumbs */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <Skeleton className="h-8 w-64" /> {/* Title */}
            <Skeleton className="h-5 w-96" /> {/* Description */}
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-32" /> {/* Import Button */}
            <Skeleton className="h-10 w-32" /> {/* Create Button */}
          </div>
        </div>
      </div>

      {/* Controls Skeleton */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Skeleton className="h-10 w-full sm:w-72" /> {/* Search */}
        </div>
        <Skeleton className="h-10 w-[120px]" /> {/* View Toggle */}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[120px]" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-[60px]" />
                    <Skeleton className="h-5 w-[70px]" />
                  </div>
                </div>
              </div>
              <Skeleton className="h-8 w-8" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-[80%]" />
              <Skeleton className="h-4 w-[60%]" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
