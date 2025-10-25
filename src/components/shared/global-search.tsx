"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calculator, Calendar, User, Search, ArrowRight } from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useSearch } from "@/hooks/use-search";
import { mockSearchResults, groupSearchResults } from "@/lib/search-data";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
  const { isOpen, open, close } = useSearch();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = React.useState("");

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        open();
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open]);

  const handleSelect = (href: string) => {
    close();
    setSearchQuery("");
    router.push(href);
  };

  const groupedResults = React.useMemo(() => {
    return groupSearchResults(mockSearchResults);
  }, []);

  return (
    <CommandDialog open={isOpen} onOpenChange={close}>
      <CommandInput
        placeholder="Tìm kiếm trang, KPI, tài liệu..."
        value={searchQuery}
        onValueChange={setSearchQuery}
      />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="bg-muted rounded-full p-3">
              <Search className="text-muted-foreground h-6 w-6" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm font-medium">Không tìm thấy kết quả</p>
              <p className="text-muted-foreground text-xs">Thử tìm kiếm với từ khóa khác</p>
            </div>
          </div>
        </CommandEmpty>

        {Object.entries(groupedResults).map(([category, results], index) => (
          <React.Fragment key={category}>
            <CommandGroup heading={category}>
              {results.map((result) => (
                <CommandItem
                  key={result.id}
                  value={`${result.title} ${result.description || ""} ${result.keywords?.join(" ") || ""}`}
                  onSelect={() => handleSelect(result.href)}
                  className="gap-3 py-3"
                >
                  <div className="bg-background flex h-9 w-9 items-center justify-center rounded-md border">
                    <result.icon className="text-muted-foreground h-4 w-4" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium">{result.title}</span>
                      {result.badge && (
                        <span
                          className={cn(
                            "shrink-0 rounded px-1.5 py-0.5 text-xs font-medium",
                            result.badge.variant === "success" &&
                              "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
                            result.badge.variant === "warning" &&
                              "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
                            result.badge.variant === "danger" &&
                              "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                            result.badge.variant === "default" && "bg-muted text-muted-foreground",
                          )}
                        >
                          {result.badge.text}
                        </span>
                      )}
                    </div>
                    {result.description && (
                      <span className="text-muted-foreground truncate text-xs">
                        {result.description}
                      </span>
                    )}
                  </div>
                  <ArrowRight className="text-muted-foreground/50 h-4 w-4 shrink-0" />
                </CommandItem>
              ))}
            </CommandGroup>
            {index < Object.entries(groupedResults).length - 1 && <CommandSeparator />}
          </React.Fragment>
        ))}

        <CommandSeparator />
        <CommandGroup heading="Hành động nhanh">
          <CommandItem className="gap-3">
            <div className="bg-background flex h-9 w-9 items-center justify-center rounded-md border">
              <Calendar className="text-muted-foreground h-4 w-4" />
            </div>
            <span className="text-sm">Lịch làm việc</span>
            <CommandShortcut>⌘C</CommandShortcut>
          </CommandItem>
          <CommandItem className="gap-3">
            <div className="bg-background flex h-9 w-9 items-center justify-center rounded-md border">
              <Calculator className="text-muted-foreground h-4 w-4" />
            </div>
            <span className="text-sm">Tính toán KPI</span>
            <CommandShortcut>⌘K</CommandShortcut>
          </CommandItem>
          <CommandItem className="gap-3">
            <div className="bg-background flex h-9 w-9 items-center justify-center rounded-md border">
              <User className="text-muted-foreground h-4 w-4" />
            </div>
            <span className="text-sm">Hồ sơ cá nhân</span>
            <CommandShortcut>⌘P</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
