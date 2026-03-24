"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, Table as TableIcon } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ViewMode = "table" | "card";

interface ViewToggleProps {
    defaultView?: ViewMode;
}

export function ViewToggle({ defaultView = "table" }: ViewToggleProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Get current view from URL or fallback to default
    const view = (searchParams.get("view") as ViewMode) || defaultView;

    const onViewChange = (value: string) => {
        const params = new URLSearchParams(searchParams);
        params.set("view", value);

        // Replace current URL with new params without reloading
        router.replace(`${pathname}?${params.toString()}`);
    };

    return (
        <Tabs value={view} onValueChange={onViewChange}>
            <TabsList className="grid w-[120px] grid-cols-2">
                <TabsTrigger value="table">
                    <TableIcon className="h-4 w-4" />
                    <span className="sr-only">Table view</span>
                </TabsTrigger>
                <TabsTrigger value="card">
                    <LayoutGrid className="h-4 w-4" />
                    <span className="sr-only">Card view</span>
                </TabsTrigger>
            </TabsList>
        </Tabs>
    );
}
