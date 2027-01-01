import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { cn } from "../lib/cn";

const buttonVariants = {
  primary:
    "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/20",
  dark: "bg-secondary text-on-secondary hover:-translate-y-0.5 hover:shadow-lg hover:shadow-secondary/20",
  outline:
    "border border-border bg-surface text-text hover:border-border-hover hover:bg-surface-hover",
  ghost: "bg-transparent text-text/70 hover:bg-text/5 hover:text-text",
  whatsapp:
    "bg-whatsapp text-on-whatsapp hover:-translate-y-0.5 hover:shadow-lg hover:shadow-whatsapp-shadow/15",
  danger:
    "border border-error-border bg-error-soft text-error hover:bg-error-hover",
};

const buttonSizes = {
  sm: "px-3.5 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-sm",
};

function buttonClasses(variant = "primary", size = "md", className) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200",
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

export function Button({ className, variant, size, ...props }) {
  return (
    <button
      className={buttonClasses(variant, size, [
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      ])}
      {...props}
    />
  );
}

export function LinkButton({ to, className, variant, size, ...props }) {
  const classes = buttonClasses(variant, size, className);
  return to != null ? (
    <Link to={to} className={classes} {...props} />
  ) : (
    <a className={classes} {...props} />
  );
}

const controlClasses =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text outline-none transition placeholder:text-text/35 focus:border-focus focus:ring-4 focus:ring-focus/10";

export const Input = forwardRef(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(controlClasses, className)} {...props} />;
});

export const Textarea = forwardRef(function Textarea(
  { className, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      className={cn(controlClasses, "min-h-28 resize-y", className)}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select(
  { className, children, ...props },
  ref,
) {
  return (
    <select
      ref={ref}
      className={cn(controlClasses, "appearance-none", className)}
      {...props}
    >
      {children}
    </select>
  );
});

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border-subtle bg-surface shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

export function Badge({ variant = "available", className, children }) {
  const styles = {
    available: "bg-success/25 text-text",
    low: "bg-warning-soft text-warning",
    soldout: "bg-soldout text-on-soldout",
    hidden: "bg-text/8 text-text/55",
    brand: "bg-primary text-on-primary",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
        styles[variant] || styles.available,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div className="space-y-2">
      <label className="block space-y-2">
        <span className="block text-sm font-semibold text-text">{label}</span>
        {children}
      </label>
      {hint && <p className="text-xs leading-relaxed text-text/50">{hint}</p>}
    </div>
  );
}

export function ErrorMessage({ className, children }) {
  return (
    <div
      role="alert"
      className={cn(
        "rounded-xl border border-error-border bg-error-soft px-4 py-3 text-sm text-error",
        className,
      )}
    >
      {children}
    </div>
  );
}
