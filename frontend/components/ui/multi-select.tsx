"use client";

import * as React from "react";
import { ChevronDown, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export type MultiSelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type MultiSelectProps = {
  options: MultiSelectOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  maxCount?: number;
  initialDisplayLimit?: number;
  searchable?: boolean;
  hideSelectAll?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-invalid"?: boolean;
  onSearchChange?: (value: string) => void;
};

export function MultiSelect({
  options,
  value,
  onValueChange,
  placeholder = "Select options",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  maxCount = 3,
  initialDisplayLimit,
  searchable = true,
  hideSelectAll = false,
  disabled = false,
  className,
  id,
  "aria-invalid": ariaInvalid,
  onSearchChange,
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const selectedOptions = React.useMemo(
    () =>
      value
        .map((item) => options.find((option) => option.value === item))
        .filter((option): option is MultiSelectOption => Boolean(option)),
    [options, value]
  );

  const filteredOptions = React.useMemo(() => {
    if (!searchable || !search.trim()) {
      return options;
    }

    const query = search.toLowerCase();
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.value.toLowerCase().includes(query)
    );
  }, [options, search, searchable]);

  const visibleOptions = React.useMemo(() => {
    if (search.trim() || !initialDisplayLimit) {
      return filteredOptions;
    }

    const limited = options.slice(0, initialDisplayLimit);
    const selectedExtras = value
      .map((item) => options.find((option) => option.value === item))
      .filter((option): option is MultiSelectOption => Boolean(option))
      .filter(
        (option) => !limited.some((item) => item.value === option.value)
      );

    return [...limited, ...selectedExtras];
  }, [filteredOptions, initialDisplayLimit, options, search, value]);

  const enabledOptions = options.filter((option) => !option.disabled);
  const selectableVisibleOptions = visibleOptions.filter(
    (option) => !option.disabled
  );
  const allSelected =
    selectableVisibleOptions.length > 0 &&
    selectableVisibleOptions.every((option) =>
      value.includes(option.value)
    );
  const isLimitedView = Boolean(initialDisplayLimit) && !search.trim();

  const toggleOption = (optionValue: string) => {
    if (disabled) {
      return;
    }

    const option = options.find((item) => item.value === optionValue);
    if (option?.disabled) {
      return;
    }

    onValueChange(
      value.includes(optionValue)
        ? value.filter((item) => item !== optionValue)
        : [...value, optionValue]
    );
  };

  const toggleAll = () => {
    if (disabled) {
      return;
    }

    if (allSelected) {
      const visibleValues = new Set(
        selectableVisibleOptions.map((option) => option.value)
      );
      onValueChange(value.filter((item) => !visibleValues.has(item)));
      return;
    }

    const nextValues = new Set(value);
    selectableVisibleOptions.forEach((option) => nextValues.add(option.value));
    onValueChange(Array.from(nextValues));
  };

  const removeOption = (
    event: React.MouseEvent<HTMLSpanElement>,
    optionValue: string
  ) => {
    event.preventDefault();
    event.stopPropagation();
    onValueChange(value.filter((item) => item !== optionValue));
  };

  const visibleBadges = selectedOptions.slice(0, maxCount);
  const hiddenCount = Math.max(selectedOptions.length - maxCount, 0);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setSearch("");
          onSearchChange?.("");
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={ariaInvalid}
          disabled={disabled}
          className={cn(
            "h-auto min-h-9 w-full justify-between px-3 py-2 font-normal",
            className
          )}
        >
          <div className="flex flex-1 flex-wrap items-center gap-1">
            {selectedOptions.length > 0 ? (
              <>
                {visibleBadges.map((option) => (
                  <Badge
                    key={option.value}
                    variant="secondary"
                    className="gap-1 pr-1"
                  >
                    {option.label}
                    <span
                      role="button"
                      tabIndex={0}
                      className="rounded-full outline-none hover:bg-muted"
                      onClick={(event) => removeOption(event, option.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          removeOption(
                            event as unknown as React.MouseEvent<HTMLSpanElement>,
                            option.value
                          );
                        }
                      }}
                    >
                      <X className="size-3" />
                    </span>
                  </Badge>
                ))}
                {hiddenCount > 0 && (
                  <Badge variant="secondary">+{hiddenCount} more</Badge>
                )}
              </>
            ) : (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
          </div>
          <ChevronDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start">
        {searchable && (
          <div className="p-2">
            <Input
              value={search}
              onChange={(event) => {
                const nextSearch = event.target.value;
                setSearch(nextSearch);
                onSearchChange?.(nextSearch);
              }}
              placeholder={searchPlaceholder}
              className="h-8"
            />
          </div>
        )}
        {!hideSelectAll && selectableVisibleOptions.length > 0 && (
          <>
            <button
              type="button"
              className="flex w-full items-center px-3 py-2 text-left text-sm hover:bg-muted"
              onClick={toggleAll}
            >
              {allSelected ? "Clear all" : "Select all"}
            </button>
            <Separator />
          </>
        )}
        <ScrollArea className={cn(isLimitedView ? "max-h-44" : "max-h-60")}>
          {visibleOptions.length === 0 ? (
            <div className="px-3 py-6 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </div>
          ) : (
            <div className="p-1">
              {visibleOptions.map((option) => {
                const isSelected = value.includes(option.value);

                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={option.disabled}
                    className={cn(
                      "flex w-full items-center rounded-xl px-3 py-2 text-left text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
                      isSelected && "bg-muted"
                    )}
                    onClick={() => toggleOption(option.value)}
                  >
                    <span
                      className={cn(
                        "mr-2 flex size-4 items-center justify-center rounded-sm border",
                        isSelected &&
                          "border-primary bg-primary text-primary-foreground"
                      )}
                    >
                      {isSelected ? "✓" : null}
                    </span>
                    {option.label}
                  </button>
                );
              })}
              {isLimitedView && options.length > initialDisplayLimit! && (
                <p className="px-3 py-2 text-xs text-muted-foreground">
                  Showing {initialDisplayLimit} categories. Search to find more.
                </p>
              )}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
