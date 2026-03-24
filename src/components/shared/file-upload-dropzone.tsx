"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, File, Image, FileText, Loader2, CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export interface UploadedFile {
    name: string;
    url: string;
    type: string;
    size: number;
}

interface FileUploadDropzoneProps {
    onFilesUploaded: (files: UploadedFile[]) => void;
    existingFiles?: UploadedFile[];
    onRemoveFile?: (index: number) => void;
    maxFiles?: number;
    maxSize?: number; // in bytes
    accept?: Record<string, string[]>;
    disabled?: boolean;
}

const fileIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    image: Image,
    pdf: FileText,
    default: File,
};

function getFileIcon(type: string) {
    if (type.startsWith("image/")) return fileIcons.image;
    if (type === "application/pdf") return fileIcons.pdf;
    return fileIcons.default;
}

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileUploadDropzone({
    onFilesUploaded,
    existingFiles = [],
    onRemoveFile,
    maxFiles = 5,
    maxSize = 10 * 1024 * 1024, // 10MB
    accept = {
        "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp"],
        "application/pdf": [".pdf"],
        "application/msword": [".doc"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    disabled = false,
}: FileUploadDropzoneProps) {
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);

    const uploadFile = async (file: File): Promise<UploadedFile> => {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            throw new Error("Upload failed");
        }

        const data = await response.json();
        return {
            name: file.name,
            url: data.url,
            type: file.type,
            size: file.size,
        };
    };

    const onDrop = useCallback(
        async (acceptedFiles: File[]) => {
            if (disabled) return;

            setError(null);
            setUploading(true);
            setUploadProgress(0);

            const uploadedFiles: UploadedFile[] = [];
            const totalFiles = acceptedFiles.length;

            try {
                for (let i = 0; i < acceptedFiles.length; i++) {
                    const file = acceptedFiles[i];

                    if (file.size > maxSize) {
                        setError(`File "${file.name}" quá lớn. Tối đa ${formatFileSize(maxSize)}`);
                        continue;
                    }

                    const uploaded = await uploadFile(file);
                    uploadedFiles.push(uploaded);
                    setUploadProgress(((i + 1) / totalFiles) * 100);
                }

                if (uploadedFiles.length > 0) {
                    onFilesUploaded(uploadedFiles);
                }
            } catch (err) {
                setError("Không thể tải lên file. Vui lòng thử lại.");
                console.error("Upload error:", err);
            } finally {
                setUploading(false);
                setUploadProgress(0);
            }
        },
        [disabled, maxSize, onFilesUploaded]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept,
        maxFiles: maxFiles - existingFiles.length,
        disabled: disabled || uploading || existingFiles.length >= maxFiles,
    });

    const canAddMore = existingFiles.length < maxFiles;

    return (
        <div className="space-y-4">
            {/* Dropzone */}
            {canAddMore && (
                <motion.div
                    {...getRootProps()}
                    whileHover={!disabled && !uploading ? { scale: 1.01 } : {}}
                    whileTap={!disabled && !uploading ? { scale: 0.99 } : {}}
                    className={cn(
                        "relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200",
                        isDragActive && "border-primary bg-primary/5",
                        !isDragActive && "border-muted-foreground/25 hover:border-primary/50",
                        (disabled || uploading) && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <input {...getInputProps()} />

                    {uploading ? (
                        <div className="space-y-4">
                            <Loader2 className="w-10 h-10 mx-auto text-primary animate-spin" />
                            <p className="text-sm text-muted-foreground">Đang tải lên...</p>
                            <Progress value={uploadProgress} className="w-48 mx-auto h-2" />
                        </div>
                    ) : (
                        <>
                            <motion.div
                                animate={isDragActive ? { y: -5 } : { y: 0 }}
                                className="space-y-3"
                            >
                                <div
                                    className={cn(
                                        "w-14 h-14 mx-auto rounded-full flex items-center justify-center transition-colors",
                                        isDragActive ? "bg-primary/10" : "bg-muted"
                                    )}
                                >
                                    <Upload
                                        className={cn(
                                            "w-6 h-6 transition-colors",
                                            isDragActive ? "text-primary" : "text-muted-foreground"
                                        )}
                                    />
                                </div>
                                <div>
                                    <p className="font-medium">
                                        {isDragActive ? "Thả file vào đây" : "Kéo thả file vào đây"}
                                    </p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        hoặc <span className="text-primary">chọn từ máy tính</span>
                                    </p>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Hỗ trợ: PNG, JPG, PDF, DOC, DOCX (tối đa {formatFileSize(maxSize)})
                                </p>
                            </motion.div>
                        </>
                    )}
                </motion.div>
            )}

            {/* Error */}
            {error && (
                <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-destructive"
                >
                    {error}
                </motion.p>
            )}

            {/* Uploaded Files */}
            <AnimatePresence>
                {existingFiles.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-2"
                    >
                        <p className="text-sm font-medium">
                            Đã tải lên ({existingFiles.length}/{maxFiles})
                        </p>
                        <div className="space-y-2">
                            {existingFiles.map((file, index) => {
                                const FileIcon = getFileIcon(file.type);
                                return (
                                    <motion.div
                                        key={file.url}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 20 }}
                                        className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg group"
                                    >
                                        <div className="p-2 rounded-lg bg-background">
                                            <FileIcon className="w-5 h-5 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{file.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatFileSize(file.size)}
                                            </p>
                                        </div>
                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        {onRemoveFile && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={() => onRemoveFile(index)}
                                            >
                                                <X className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
