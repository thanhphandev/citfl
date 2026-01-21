"use client";

import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
    label: string;
    href?: string;
    active?: boolean;
}

interface PageHeaderProps {
    heading: string;
    text?: string;
    children?: React.ReactNode;
    className?: string; // Additional className for the wrapper
}

export function PageHeader({
    heading,
    text,
    children,
    className,
}: PageHeaderProps) {
    const pathname = usePathname();

    // Auto-generate breadcrumbs based on pathname if not provided? 
    // For now, let's keep it simple or allow manual breadcrumbs injection.
    // Actually, let's implement a simple auto-breadcrumb based on path segments.

    const generateBreadcrumbs = (): BreadcrumbItem[] => {
        // This is a naive implementation; for production apps with complex routes, 
        // you might want a more robust solution or manual mapping.
        const segments = pathname.split("/").filter(Boolean);
        const breadcrumbs: BreadcrumbItem[] = [
            { label: "Home", href: "/dashboard" },
        ];

        let currentPath = "";
        segments.forEach((segment, index) => {
            // Skip "dashboard" since we added Home manually
            if (segment === "dashboard") return;

            currentPath += `/${segment}`;
            const isLast = index === segments.length - 1;

            breadcrumbs.push({
                label: segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " "),
                href: isLast ? undefined : currentPath,
                active: isLast,
            });
        });

        return breadcrumbs;
    };

    const breadcrumbs = generateBreadcrumbs();

    return (
        <div className={cn("flex flex-col gap-4 pb-4 md:pb-8", className)}>
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
                <ol className="flex items-center gap-1 md:gap-2">
                    {breadcrumbs.map((item, index) => (
                        <li key={item.label} className="flex items-center gap-1 md:gap-2">
                            {index > 0 && <ChevronRight className="h-4 w-4" />}
                            {item.href ? (
                                <Link
                                    href={item.href}
                                    className="hover:text-foreground transition-colors flex items-center gap-1"
                                >
                                    {index === 0 && <Home className="h-3 w-3 mb-0.5" />}
                                    {item.label}
                                </Link>
                            ) : (
                                <span className={cn("font-medium text-foreground", index === 0 && "flex items-center gap-1")}>
                                    {index === 0 && <Home className="h-3 w-3 mb-0.5" />}
                                    {item.label}
                                </span>
                            )}
                        </li>
                    ))}
                </ol>
            </nav>

            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1.5">
                    <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                        {heading}
                    </h1>
                    {text && <p className="text-muted-foreground">{text}</p>}
                </div>
                {children && <div className="flex items-center gap-2">{children}</div>}
            </div>
        </div>
    );
}
