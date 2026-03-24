"use client";

import { AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ErrorStateProps {
    title?: string;
    error?: Error | string | null;
    onRetry?: () => void;
    className?: string;
}

export function ErrorState({
    title = "Đã xảy ra lỗi",
    error,
    onRetry,
    className,
}: ErrorStateProps) {
    const errorMessage = error instanceof Error ? error.message : typeof error === "string" ? error : "Không thể tải dữ liệu. Vui lòng thử lại sau.";

    return (
        <div className={`flex flex-col items-center justify-center p-8 space-y-4 ${className}`}>
            <Alert variant="destructive" className="max-w-md w-full">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{title}</AlertTitle>
                <AlertDescription>
                    {errorMessage}
                </AlertDescription>
            </Alert>

            {onRetry && (
                <Button onClick={onRetry} variant="outline" className="gap-2">
                    <RefreshCcw className="h-4 w-4" />
                    Thử lại
                </Button>
            )}
        </div>
    );
}
