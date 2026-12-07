"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        root: "w-full",
        months: "flex flex-col sm:flex-row gap-4 w-full",
        month: "flex flex-col gap-3 w-full relative",
        month_caption: "flex items-center justify-between px-1 h-9",
        caption_label: "text-sm font-bold text-slate-900",
        nav: "flex items-center gap-1 absolute right-1 top-1 z-10",
        button_previous: cn(
          buttonVariants({ variant: "ghost" }),
          "h-7 w-7 p-0 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        ),
        button_next: cn(
          buttonVariants({ variant: "ghost" }),
          "h-7 w-7 p-0 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        ),
        month_grid: "w-full border-collapse",
        weekdays: "grid grid-cols-7 w-full mb-1",
        weekday: "text-slate-400 font-medium text-[11px] text-center py-1",
        weeks: "flex flex-col gap-1 w-full",
        week: "grid grid-cols-7 w-full",
        day: "flex items-center justify-center p-0 text-center text-sm relative",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-medium text-sm rounded-full hover:bg-[#f97316]/10 hover:text-[#f97316] transition-colors"
        ),
        selected:
          "[&>button]:!bg-[#f97316] [&>button]:!text-white [&>button]:font-bold [&>button]:shadow-xs",
        today:
          "[&>button]:border [&>button]:border-[#f97316] [&>button]:text-[#f97316] [&>button]:font-bold",
        outside: "[&>button]:text-slate-300 [&>button]:opacity-60",
        disabled: "[&>button]:text-slate-300 [&>button]:opacity-40",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }: { orientation?: "left" | "right" | "up" | "down" }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
