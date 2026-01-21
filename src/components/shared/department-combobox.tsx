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
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { DepartmentListItem } from "@/types/department";

interface DepartmentComboboxProps {
  value: string;
  onChange: (value: string) => void;
  departments: DepartmentListItem[];
  isLoading?: boolean;
  disabled?: boolean;
  currentDepartmentId?: string;
  placeholder?: string;
  id?: string;
}

/**
 * Reusable combobox for selecting parent department
 * Filters out current department to prevent self-selection
 */
export function DepartmentCombobox({
  value,
  onChange,
  departments,
  isLoading = false,
  disabled = false,
  currentDepartmentId,
  placeholder = "Chọn đơn vị cấp trên...",
  id,
}: DepartmentComboboxProps) {
  const [open, setOpen] = React.useState(false);

  // Filter out current department from list
  const filteredDepartments = React.useMemo(() => {
    if (!currentDepartmentId) return departments;
    return departments.filter((dept) => dept._id !== currentDepartmentId);
  }, [departments, currentDepartmentId]);

  const selectedDepartment = filteredDepartments.find(
    (dept) => dept._id === value
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled || isLoading}
        >
          {isLoading ? (
            <span className="text-muted-foreground">Đang tải...</span>
          ) : selectedDepartment ? (
            <span>
              {selectedDepartment.name} ({selectedDepartment.code})
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Tìm kiếm phòng ban..." />
          <CommandEmpty>Không tìm thấy phòng ban.</CommandEmpty>
          <CommandGroup className="max-h-64 overflow-auto">
            {/* Option to clear selection */}
            <CommandItem
              value=""
              onSelect={() => {
                onChange("");
                setOpen(false);
              }}
            >
              <Check
                className={cn(
                  "mr-2 h-4 w-4",
                  !value ? "opacity-100" : "opacity-0"
                )}
              />
              <span className="text-muted-foreground">(Không có)</span>
            </CommandItem>

            {filteredDepartments.map((dept) => (
              <CommandItem
                key={dept._id}
                value={`${dept.name}-${dept.code}`}
                onSelect={() => {
                  onChange(dept._id);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === dept._id ? "opacity-100" : "opacity-0"
                  )}
                />
                {dept.name} <span className="ml-1 text-muted-foreground">({dept.code})</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
