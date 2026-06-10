"use client";

import { useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import Button from "@/components/ui/Button";
import { formatDate, formatCurrency } from "@/utils/formatters";

/**
 * Export transactions to CSV format
 */
function exportToCSV(transactions) {
  const headers = [
    "Date",
    "Type",
    "Amount (BDT)",
    "Platform",
    "Note",
    "Created At",
  ];

  const rows = transactions.map((tx) => [
    formatDate(tx.transactionDate),
    tx.type,
    tx.amount.toFixed(2),
    tx.platform,
    `"${(tx.note || "").replace(/"/g, '""')}"`,
    formatDate(tx.createdAt),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `fund-tracker-export-${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Export transactions to Excel format using SheetJS
 */
async function exportToExcel(transactions) {
  const XLSX = await import("xlsx");

  const data = transactions.map((tx) => ({
    Date: formatDate(tx.transactionDate),
    Type: tx.type,
    "Amount (BDT)": tx.amount,
    Platform: tx.platform,
    Note: tx.note || "",
    "Created At": formatDate(tx.createdAt),
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  // Auto-size columns
  const colWidths = [
    { wch: 15 },
    { wch: 10 },
    { wch: 15 },
    { wch: 15 },
    { wch: 40 },
    { wch: 15 },
  ];
  worksheet["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");
  XLSX.writeFile(
    workbook,
    `fund-tracker-export-${new Date().toISOString().split("T")[0]}.xlsx`
  );
}

/**
 * Export buttons component
 */
export default function ExportButtons({ transactions = [] }) {
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);

  const handleCSVExport = async () => {
    if (!transactions.length) return;
    setIsExportingCSV(true);
    try {
      exportToCSV(transactions);
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleExcelExport = async () => {
    if (!transactions.length) return;
    setIsExportingExcel(true);
    try {
      await exportToExcel(transactions);
    } finally {
      setIsExportingExcel(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleCSVExport}
        isLoading={isExportingCSV}
        disabled={!transactions.length}
        title={!transactions.length ? "No data to export" : "Export as CSV"}
      >
        <FileText className="w-4 h-4" />
        Export CSV
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleExcelExport}
        isLoading={isExportingExcel}
        disabled={!transactions.length}
        title={!transactions.length ? "No data to export" : "Export as Excel"}
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export Excel
      </Button>
    </div>
  );
}
