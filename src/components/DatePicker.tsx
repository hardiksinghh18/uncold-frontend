"use client";

import React, { useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker as MuiDatePicker } from "@mui/x-date-pickers/DatePicker";

interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  min?: string; // YYYY-MM-DD
  max?: string; // YYYY-MM-DD
  label?: string;
  align?: "left" | "right";
}

function parseIsoToLocalDate(iso?: string): Date | undefined {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return undefined;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? undefined : dt;
}

function formatLocalDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function EmptyField() {
  return null;
}

const muiDarkGlassTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#38bdf8",
      contrastText: "#04131e",
    },
    background: {
      paper: "#0e1017",
    },
    text: {
      primary: "#f4f4f5",
      secondary: "#a1a1aa",
    },
  },
  typography: {
    fontFamily: "inherit",
  },
  shape: {
    borderRadius: 12,
  },
});

export function DatePicker({
  value,
  onChange,
  min,
  max,
  label,
  align = "left",
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const selectedDate = useMemo(() => parseIsoToLocalDate(value) ?? null, [value]);
  const minDate = useMemo(() => parseIsoToLocalDate(min), [min]);
  const maxDate = useMemo(() => parseIsoToLocalDate(max), [max]);

  const displayText = selectedDate ? format(selectedDate, "MMM d, yyyy") : "Select date";

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label ? `${label}: ${displayText}` : displayText}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
          open
            ? "bg-white/[0.09] border-white/25 text-white shadow-sm"
            : "bg-white/[0.04] hover:bg-white/[0.08] border-white/10 hover:border-white/20 text-zinc-200"
        }`}
      >
        <CalendarIcon size={12} className="text-sky-400 shrink-0" />
        <span className="whitespace-nowrap">{displayText}</span>
        <ChevronDown
          size={12}
          className={`text-zinc-400 transition-transform duration-150 ${open ? "rotate-180 text-white" : ""}`}
        />
      </button>

      <ThemeProvider theme={muiDarkGlassTheme}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <MuiDatePicker
            open={open}
            onOpen={() => setOpen(true)}
            onClose={() => setOpen(false)}
            value={selectedDate}
            minDate={minDate}
            maxDate={maxDate}
            desktopModeMediaQuery="@media (min-width: 0px)"
            closeOnSelect
            onChange={(newValue) => {
              if (!newValue || Number.isNaN(newValue.getTime())) return;
              onChange(formatLocalDateToIso(newValue));
              setOpen(false);
            }}
            slots={{
              field: EmptyField,
            }}
            slotProps={{
              popper: {
                anchorEl: () => buttonRef.current as HTMLElement,
                placement: align === "right" ? "bottom-end" : "bottom-start",
                sx: {
                  zIndex: 60,
                  mt: 0.75,
                },
              },
              desktopPaper: {
                sx: {
                  backgroundColor: "rgba(14, 16, 23, 0.96)",
                  backdropFilter: "blur(20px)",
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  borderRadius: "14px",
                  boxShadow: "0 20px 48px -12px rgba(0, 0, 0, 0.9)",
                  color: "#f4f4f5",
                  "& .MuiDateCalendar-root": {
                    width: "264px",
                    maxHeight: "286px",
                  },
                  "& .MuiPickersCalendarHeader-root": {
                    paddingLeft: "14px",
                    paddingRight: "10px",
                    marginTop: "6px",
                    marginBottom: "2px",
                  },
                  "& .MuiPickersCalendarHeader-label": {
                    fontSize: "0.8rem",
                    fontWeight: 600,
                  },
                  "& .MuiDayCalendar-weekDayLabel": {
                    width: "32px",
                    height: "26px",
                    fontSize: "0.68rem",
                    color: "#71717a",
                  },
                  "& .MuiPickersDay-root": {
                    width: "32px",
                    height: "32px",
                    fontSize: "0.75rem",
                    borderRadius: "9px",
                  },
                  "& .MuiPickersDay-root.MuiPickersDay-today": {
                    borderColor: "#34d399",
                    color: "#34d399",
                  },
                  "& .MuiPickersDay-root.Mui-selected": {
                    backgroundColor: "#38bdf8",
                    color: "#04131e",
                    fontWeight: 600,
                  },
                  "& .MuiPickersDay-root.Mui-selected:hover": {
                    backgroundColor: "#7dd3fc",
                  },
                  "& .MuiPickersDay-root.Mui-disabled": {
                    opacity: 0.25,
                  },
                },
              },
            }}
          />
        </LocalizationProvider>
      </ThemeProvider>
    </div>
  );
}
