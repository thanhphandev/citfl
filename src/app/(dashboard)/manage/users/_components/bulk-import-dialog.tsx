"use client";

import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BulkImportRow, BulkImportResult } from "@/types/user";
import { bulkImportUsers } from "@/actions/user.actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface BulkImportDialogProps {
  open: boolean;
  onClose: () => void;
}

export function BulkImportDialog({ open, onClose }: BulkImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<BulkImportRow[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: BulkImportRow[]) => bulkImportUsers(data),
    onSuccess: (resultData) => {
      // Handle ActionResponse - unwrap if it's an object with data
      const result: BulkImportResult = Array.isArray(resultData) ? resultData[0] : resultData;
      setImportResult(result);
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users-list"] });
      
      if (result.failed === 0) {
        toast.success(`Đã nhập thành công ${result.success} người dùng`);
      } else {
        toast.warning(
          `Nhập thành công ${result.success}/${result.total} người dùng`
        );
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Không thể nhập dữ liệu");
    },
  });

  const parseFile = (selectedFile: File) => {
    setFile(selectedFile);
    setParseErrors([]);
    setParsedData([]);
    setImportResult(null);

    const fileExtension = selectedFile.name.split(".").pop()?.toLowerCase();

    if (fileExtension === "csv") {
      Papa.parse<Record<string, string>>(selectedFile, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const data = results.data.map((row) => ({
            name: row.name || row["Họ và tên"] || "",
            email: row.email || row["Email"] || "",
            password: row.password || row["Mật khẩu"] || "",
            departmentCode: row.departmentCode || row["Mã đơn vị"] || "",
            role: (row.role || row["Vai trò"] || "staff") as "staff" | "manager" | "admin",
          }));
          
          if (data.length === 0) {
            setParseErrors(["File không có dữ liệu hợp lệ"]);
          } else {
            setParsedData(data);
          }
        },
        error: (error) => {
          setParseErrors([`Lỗi phân tích CSV: ${error.message}`]);
        },
      });
    } else if (fileExtension === "xlsx" || fileExtension === "xls") {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet);

          const parsed = jsonData.map((row) => ({
            name: row.name || row["Họ và tên"] || "",
            email: row.email || row["Email"] || "",
            password: row.password || row["Mật khẩu"] || "",
            departmentCode: row.departmentCode || row["Mã đơn vị"] || "",
            role: (row.role || row["Vai trò"] || "staff") as "staff" | "manager" | "admin",
          }));

          if (parsed.length === 0) {
            setParseErrors(["File không có dữ liệu hợp lệ"]);
          } else {
            setParsedData(parsed);
          }
        } catch (error) {
          setParseErrors([
            `Lỗi phân tích Excel: ${error instanceof Error ? error.message : "Unknown error"}`,
          ]);
        }
      };
      reader.readAsArrayBuffer(selectedFile);
    } else {
      setParseErrors(["Định dạng file không được hỗ trợ. Vui lòng chọn file CSV hoặc Excel."]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      parseFile(selectedFile);
    }
  };

  const handleImport = () => {
    if (parsedData.length > 0) {
      mutation.mutate(parsedData);
    }
  };

  const handleClose = () => {
    setFile(null);
    setParsedData([]);
    setParseErrors([]);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  const downloadTemplate = () => {
    const csv = `name,email,password,departmentCode,role
Nguyễn Văn A,nguyenvana@agu.edu.vn,password123,KHTN,staff
Trần Thị B,tranthib@agu.edu.vn,password456,KTNN,manager`;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "template_import_users.csv";
    link.click();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Nhập người dùng từ file</DialogTitle>
          <DialogDescription>
            Tải lên file CSV hoặc Excel chứa danh sách người dùng. File phải có các
            cột: name, email, password (tùy chọn), departmentCode, role (tùy chọn).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={mutation.isPending}
            >
              <Upload className="mr-2 h-4 w-4" />
              Chọn file
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={downloadTemplate}
              disabled={mutation.isPending}
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Tải file mẫu
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
            {file && <span className="text-sm text-muted-foreground">{file.name}</span>}
          </div>

          {parseErrors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside">
                  {parseErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {parsedData.length > 0 && !importResult && (
            <div className="space-y-2">
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertDescription>
                  Đã phân tích thành công {parsedData.length} dòng dữ liệu
                </AlertDescription>
              </Alert>

              <div className="rounded-md border max-h-64 overflow-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Họ và tên</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Mã đơn vị</TableHead>
                      <TableHead>Vai trò</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedData.slice(0, 5).map((row, index) => (
                      <TableRow key={index}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.email}</TableCell>
                        <TableCell>{row.departmentCode}</TableCell>
                        <TableCell>{row.role || "staff"}</TableCell>
                      </TableRow>
                    ))}
                    {parsedData.length > 5 && (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center text-muted-foreground">
                          ... và {parsedData.length - 5} dòng khác
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {importResult && (
            <div className="space-y-2">
              <Alert variant={importResult.failed === 0 ? "default" : "destructive"}>
                {importResult.failed === 0 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>
                  <p>
                    Đã nhập thành công <strong>{importResult.success}</strong> /{" "}
                    {importResult.total} người dùng
                  </p>
                  {importResult.failed > 0 && (
                    <p className="mt-1">
                      <strong>{importResult.failed}</strong> dòng thất bại
                    </p>
                  )}
                </AlertDescription>
              </Alert>

              {importResult.errors.length > 0 && (
                <div className="rounded-md border max-h-64 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Dòng</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Lỗi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importResult.errors.map((error, index) => (
                        <TableRow key={index}>
                          <TableCell>{error.row}</TableCell>
                          <TableCell>{error.email}</TableCell>
                          <TableCell className="text-destructive">{error.error}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={mutation.isPending}
            >
              {importResult ? "Đóng" : "Hủy"}
            </Button>
            {parsedData.length > 0 && !importResult && (
              <Button
                type="button"
                onClick={handleImport}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? "Đang nhập..." : `Nhập ${parsedData.length} người dùng`}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
