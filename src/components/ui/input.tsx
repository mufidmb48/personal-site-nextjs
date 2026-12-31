"use client";

import { AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  useId,
  type ComponentProps,
  type ReactNode,
} from "react";
import { m3Transitions } from "@/lib/motion";
import { cn } from "@/lib/utils/cn";

export type InputVariant = "outlined" | "filled";

export interface InputProps extends ComponentProps<"input"> {
  label?: string;
  supportingText?: string;
  error?: string;
  invalid?: boolean;
  variant?: InputVariant;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  containerClassName?: string;
}

export function Input({
  id,
  label,
  supportingText,
  error,
  invalid = false,
  variant = "outlined",
  leadingIcon,
  trailingIcon,
  disabled = false,
  required = false,
  className,
  containerClassName,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const hasError = Boolean(error) || invalid;
  const message = error ?? supportingText;

  const describedBy = [ariaDescribedBy, message ? messageId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cn("group flex w-full flex-col gap-1.5", containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className={cn(
            "type-label-medium w-fit text-on-surface-variant transition-colors duration-150",
            "group-focus-within:text-primary",
            hasError && "text-error group-focus-within:text-error",
            disabled && "text-on-surface/[0.38]",
          )}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-error">
              *
            </span>
          )}
        </label>
      )}

      <div
        className={cn(
          "relative flex min-h-12 w-full items-center gap-3 px-4 transition-[background-color,border-color,box-shadow] duration-150 ease-standard",
          variant === "outlined" && [
            "rounded-sm border border-outline bg-transparent",
            "hover:border-on-surface",
            "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary",
            hasError &&
              "border-error hover:border-error focus-within:border-error focus-within:ring-error",
            disabled &&
              "cursor-not-allowed border-on-surface/[0.12] bg-on-surface/[0.04] hover:border-on-surface/[0.12]",
          ],
          variant === "filled" && [
            "rounded-t-xs border-b border-on-surface-variant bg-surface-container-highest",
            "hover:bg-surface-container-high",
            "focus-within:border-b-2 focus-within:border-primary",
            hasError &&
              "border-error hover:border-error focus-within:border-error",
            disabled &&
              "cursor-not-allowed border-on-surface/[0.12] bg-on-surface/[0.04] hover:bg-on-surface/[0.04]",
          ],
        )}
      >
        {leadingIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 items-center text-on-surface-variant transition-colors duration-150",
              "group-focus-within:text-primary",
              hasError && "text-error group-focus-within:text-error",
              disabled && "text-on-surface/[0.38]",
            )}
          >
            {leadingIcon}
          </span>
        )}

        <input
          id={inputId}
          disabled={disabled}
          required={required}
          aria-invalid={hasError || undefined}
          aria-describedby={describedBy || undefined}
          className={cn(
            "type-body-large h-full w-full min-w-0 bg-transparent py-2.5 text-on-surface outline-none",
            "placeholder:text-on-surface-variant/75",
            "focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:text-on-surface/[0.38] disabled:placeholder:text-on-surface/[0.38]",
            className,
          )}
          {...props}
        />

        {hasError ? (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center text-error"
          >
            <AlertCircle size={18} strokeWidth={2} />
          </span>
        ) : trailingIcon ? (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex shrink-0 items-center text-on-surface-variant",
              disabled && "text-on-surface/[0.38]",
            )}
          >
            {trailingIcon}
          </span>
        ) : null}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {message && (
          <motion.p
            key={error ? `err-${error}` : `sup-${supportingText}`}
            id={messageId}
            role={error ? "alert" : undefined}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={m3Transitions.subtleFade}
            className={cn(
              "type-body-small px-1",
              error ? "text-error" : "text-on-surface-variant",
              disabled && "text-on-surface/[0.38]",
            )}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
