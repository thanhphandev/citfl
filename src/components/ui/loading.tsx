"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

// Loading Spinner Variants
const loadingVariants = cva("", {
  variants: {
    variant: {
      default: "text-primary",
      destructive: "text-destructive",
      outline: "text-muted-foreground",
      secondary: "text-secondary-foreground",
      ghost: "text-muted-foreground",
      link: "text-primary",
    },
    size: {
      default: "h-6 w-6",
      sm: "h-4 w-4",
      lg: "h-8 w-8",
      xl: "h-12 w-12",
      icon: "h-6 w-6",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

export interface LoadingSpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof loadingVariants> {
  label?: string
}

function LoadingSpinner({
  className,
  variant,
  size,
  label,
  ...props
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label={label || "Loading"}
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <Loader2 className={cn("animate-spin", loadingVariants({ variant, size }))} />
      {label && (
        <span className="text-sm text-muted-foreground">{label}</span>
      )}
      <span className="sr-only">{label || "Loading..."}</span>
    </div>
  )
}

// Loading Dots
interface LoadingDotsProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
}

function LoadingDots({ className, label, ...props }: LoadingDotsProps) {
  return (
    <div
      role="status"
      aria-label={label || "Loading"}
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    >
      <div className="flex gap-1">
        <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
        <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
        <div className="h-2 w-2 animate-bounce rounded-full bg-primary" />
      </div>
      {label && (
        <span className="ml-2 text-sm text-muted-foreground">{label}</span>
      )}
      <span className="sr-only">{label || "Loading..."}</span>
    </div>
  )
}

// Loading Pulse
interface LoadingPulseProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
}

function LoadingPulse({ className, label, ...props }: LoadingPulseProps) {
  return (
    <div
      role="status"
      aria-label={label || "Loading"}
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <div className="flex gap-1">
        <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
        <div className="h-2 w-2 animate-pulse rounded-full bg-primary [animation-delay:0.2s]" />
        <div className="h-2 w-2 animate-pulse rounded-full bg-primary [animation-delay:0.4s]" />
      </div>
      {label && (
        <span className="ml-2 text-sm text-muted-foreground">{label}</span>
      )}
      <span className="sr-only">{label || "Loading..."}</span>
    </div>
  )
}

// Loading Bar (Linear Progress)
interface LoadingBarProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
  progress?: number // 0-100
}

function LoadingBar({ className, label, progress, ...props }: LoadingBarProps) {
  return (
    <div
      role="status"
      aria-label={label || "Loading"}
      className={cn("w-full space-y-2", className)}
      {...props}
    >
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary">
        {progress !== undefined ? (
          <div
            className="h-full rounded-full bg-primary transition-all duration-300 ease-in-out"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        ) : (
          <div className="h-full w-1/3 animate-[shimmer_1.5s_ease-in-out_infinite] rounded-full bg-primary" />
        )}
      </div>
      <span className="sr-only">{label || "Loading..."}</span>
    </div>
  )
}

// Loading Skeleton (for content placeholders)
interface LoadingSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number
}

function LoadingSkeleton({ className, count = 1, ...props }: LoadingSkeletonProps) {
  return (
    <div className={cn("space-y-2", className)} {...props}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-4 animate-pulse rounded-md bg-muted"
        />
      ))}
    </div>
  )
}

// Full Page Loading Overlay
interface LoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
  blur?: boolean
}

function LoadingOverlay({
  className,
  label = "Đang tải...",
  blur = true,
  ...props
}: LoadingOverlayProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center",
        blur && "backdrop-blur-sm",
        "bg-background/80",
        className
      )}
      {...props}
    >
      <div className="flex flex-col items-center gap-4 rounded-lg border bg-card p-8 shadow-lg">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg font-medium text-card-foreground">{label}</p>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  )
}

// Card Loading State
interface LoadingCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string
}

function LoadingCard({ className, label = "Đang tải...", ...props }: LoadingCardProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-lg border bg-card p-12 shadow-sm",
        className
      )}
      {...props}
    >
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">{label}</p>
      <span className="sr-only">{label}</span>
    </div>
  )
}

// Inline Button Loading State
interface LoadingButtonProps extends React.HTMLAttributes<HTMLSpanElement> {
  label?: string
}

function LoadingButton({ className, label, ...props }: LoadingButtonProps) {
  return (
    <span
      role="status"
      aria-label={label || "Loading"}
      className={cn("inline-flex items-center gap-2", className)}
      {...props}
    >
      <Loader2 className="h-4 w-4 animate-spin" />
      {label && <span>{label}</span>}
      <span className="sr-only">{label || "Loading..."}</span>
    </span>
  )
}

export {
  LoadingSpinner,
  LoadingDots,
  LoadingPulse,
  LoadingBar,
  LoadingSkeleton,
  LoadingOverlay,
  LoadingCard,
  LoadingButton,
  loadingVariants,
}
