"use client";

import React from "react";
import { SidebarTrigger } from "../ui/sidebar";
import { Button } from "../ui/button";
import { Command, Search } from "lucide-react";
import { UserProfile } from "./user-profile";
import { ThemeToggle } from "./theme-toggle";
import { useSearch } from "@/hooks/use-search";
import { GlobalSearch } from "@/components/shared/global-search";

export default function Header() {
  const { open } = useSearch();

  return (
    <header
      className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 border-b backdrop-blur"
      id="header"
    >
      <div className="item-center flex h-16 justify-between px-4 sm:px-5">
        <div className="flex flex-1 items-center gap-3">
          <SidebarTrigger />
          <Button
            variant="outline"
            onClick={open}
            className="text-muted-foreground hover:bg-accent group relative h-10 w-2/3 justify-start text-sm transition-colors md:max-w-sm"
            data-testid="button-global-search"
          >
            <Search className="mr-2 h-4 w-4 shrink-0" />
            <span className="hidden flex-1 text-left sm:inline-flex">Tìm kiếm nhanh...</span>
            <span className="inline-flex flex-1 text-left sm:hidden">Tìm kiếm...</span>
            <kbd className="bg-muted text-muted-foreground pointer-events-none ml-auto hidden h-5 items-center gap-1 rounded border px-1.5 font-mono text-[10px] font-medium opacity-100 select-none sm:inline-flex">
              <Command className="h-3 w-3" />K
            </kbd>
          </Button>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle />
          <UserProfile />
        </div>
      </div>

      <GlobalSearch />
    </header>
  );
}
