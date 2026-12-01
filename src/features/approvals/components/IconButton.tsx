import { forwardRef, type ButtonHTMLAttributes } from "react";

/** 28px square icon button used across the approvals toolbars. */
const IconButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }>(
  function IconButton({ label, active, className, children, ...rest }, ref) {
    return (
      <button
        ref={ref}
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={active}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-40 outline-hidden focus-visible:ring-2 focus-visible:ring-color-primary ${
          active ? "border-color-primary bg-color-bluetint text-color-primary" : "border-color-border bg-color-surface text-color-text hover:bg-color-background"
        } ${className ?? ""}`}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
export default IconButton;
