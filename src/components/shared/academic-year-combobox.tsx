"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import type { AcademicYearClientSafe } from "@/actions/academic-year.actions";

interface AcademicYearComboboxProps {
    academicYears: AcademicYearClientSafe[];
    value?: string;
    onChange: (value: string) => void;
    isLoading?: boolean;
    disabled?: boolean;
}

export function AcademicYearCombobox({
    academicYears = [],
    value,
    onChange,
    isLoading,
    disabled,
}: AcademicYearComboboxProps) {
    const [open, setOpen] = React.useState(false);

    const selectedYear = academicYears.find((y) => y._id === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                    disabled={disabled || isLoading}
                >
                    {selectedYear ? (
                        selectedYear.name
                    ) : (
                        <span className="text-muted-foreground">
                            {isLoading ? "Đang tải..." : "Chọn niên khóa..."}
                        </span>
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0">
                <Command>
                    <CommandInput placeholder="Tìm niên khóa..." />
                    <CommandList>
                        <CommandEmpty>Không tìm thấy niên khóa.</CommandEmpty>
                        <CommandGroup>
                            {academicYears.map((year) => (
                                <CommandItem
                                    key={year._id}
                                    value={year.name}
                                    onSelect={() => {
                                        onChange(year._id === value ? "" : year._id);
                                        setOpen(false);
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value === year._id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {year.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
