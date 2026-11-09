import * as React from "react"
import { MagnifyingGlass, X } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-10 w-full min-w-0 rounded-xl border bg-card px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

/**
 * The console's search: a pill that filters as you type. Its round button is the search mark while
 * the field is empty and clears it once there is something to clear (so does Escape).
 */
function SearchPill({ value, onChange, placeholder, label, className }: { value: string; onChange: (v: string) => void; placeholder: string; label: string; className?: string }) {
  return (
    <label className={cn("flex items-center h-12 rounded-full bg-card pl-5 pr-1.5 shadow-card focus-within:ring-2 focus-within:ring-ring", className)}>
      <span className="sr-only">{label}</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => { if (e.key === "Escape") onChange("") }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground outline-none"
      />
      {value
        ? <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="w-9 h-9 shrink-0 grid place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"><X size={16} weight="bold" /></button>
        : <span aria-hidden className="w-9 h-9 shrink-0 grid place-items-center rounded-full bg-primary text-primary-foreground"><MagnifyingGlass size={17} weight="bold" /></span>}
    </label>
  )
}

export { Input, SearchPill }
