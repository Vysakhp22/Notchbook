import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const inputStyle =
  "block w-full min-w-0 rounded-md border border-border bg-input px-4 text-body text-foreground placeholder:text-muted aria-invalid:border-danger focus-visible:border-ring focus-visible:outline-offset-0";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputStyle, "h-12", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(inputStyle, "min-h-24 resize-y py-3", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(inputStyle, "h-12", className)} {...props} />;
}

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export function FormField({ id, label, error, children }: FormFieldProps) {
  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-small text-secondary">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-small text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function fieldAccessibility(id: string, error?: string) {
  return {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  };
}
