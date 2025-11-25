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
import type { UserListItem } from "@/types/department";

interface UserComboboxProps {
  value: string;
  onChange: (value: string) => void;
  users: UserListItem[];
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

/**
 * Reusable combobox for selecting department head (user)
 */
export function UserCombobox({
  value,
  onChange,
  users,
  isLoading = false,
  disabled = false,
  placeholder = "Chọn trưởng phòng...",
}: UserComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedUser = users.find((user) => user._id === value);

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
          {isLoading ? (
            <span className="text-muted-foreground">Đang tải...</span>
          ) : selectedUser ? (
            <span>
              {selectedUser.name}{" "}
              <span className="text-muted-foreground text-sm">
                ({selectedUser.email})
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
        <Command>
          <CommandInput placeholder="Tìm kiếm nhân viên..." />
          <CommandEmpty>Không tìm thấy nhân viên.</CommandEmpty>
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

            {users.map((user) => (
              <CommandItem
                key={user._id}
                value={`${user.name}-${user.email}`}
                onSelect={() => {
                  onChange(user._id);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === user._id ? "opacity-100" : "opacity-0"
                  )}
                />
                <div className="flex flex-col">
                  <span>{user.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {user.email}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
