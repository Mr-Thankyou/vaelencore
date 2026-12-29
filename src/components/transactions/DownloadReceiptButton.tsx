"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileText, Image } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { TransactionData } from "@/types";

interface Props {
  transaction: TransactionData;
}

export function DownloadReceiptButton({ transaction: tx }: Props) {
  const [loading, setLoading] = useState(false);

  const downloadPDF = async () => {
    setLoading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a5" });

      // Header
      doc.setFillColor(15, 45, 94);
      doc.rect(0, 0, 148, 35, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text("VaelenCore", 74, 15, { align: "center" });
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Transaction Receipt", 74, 23, { align: "center" });
      doc.setFont("helvetica", "bold");

      // Body
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);

      const rows: [string, string][] = [
        ["Transaction ID", tx.transactionId],
        ["Date & Time", formatDate(tx.date)],
        ["Type", tx.transactionType],
        ["Status", tx.status],
        ["Amount", formatCurrency(tx.amount)],
        ["Sender", tx.sender || "—"],
        ["Receiver", tx.receiver || "—"],
        ["Account Number", tx.accountNumber],
        ["Reference Code", tx.referenceCode],
        ["Location", tx.location],
        ["Balance After", formatCurrency(tx.balanceAfterTransaction)],
      ];

      let y = 45;
      rows.forEach(([label, value]) => {
        doc.setFont("helvetica", "bold");
        doc.setTextColor(80, 80, 80);
        doc.text(label, 10, y);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(0, 0, 0);
        doc.text(value, 80, y);
        y += 9;
      });

      // Status highlight
      doc.setFontSize(10);
      if (tx.status === "Credit") {
        doc.setTextColor(29, 158, 117);
      } else {
        doc.setTextColor(226, 75, 74);
      }
      doc.setFont("helvetica", "bold");
      doc.text(`${tx.status}: ${formatCurrency(tx.amount)}`, 74, y + 5, {
        align: "center",
      });

      // Footer
      doc.setFontSize(7);
      doc.setTextColor(150, 150, 150);
      doc.setFont("helvetica", "normal");
      doc.text("VaelenCore", 74, 195, { align: "center" });

      doc.save(`receipt-${tx.transactionId}.pdf`);
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    setLoading(true);
    try {
      const rows: [string, string][] = [
        ["Transaction ID", tx.transactionId],
        ["Date", formatDate(tx.date)],
        ["Type", tx.transactionType],
        ["Amount", formatCurrency(tx.amount)],
        ["Status", tx.status],
        ["Sender", tx.sender || "—"],
        ["Receiver", tx.receiver || "—"],
        ["Reference", tx.referenceCode],
        ["Balance After", formatCurrency(tx.balanceAfterTransaction)],
      ];

      const scale = 2;
      const W = 400;
      const headerH = 80;
      const rowH = 36;
      const summaryH = 72;
      const footerH = 36;
      const H = headerH + rows.length * rowH + summaryH + footerH;

      const canvas = document.createElement("canvas");
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext("2d")!;
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      // Header
      ctx.fillStyle = "#0F2D5E";
      ctx.fillRect(0, 0, W, headerH);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px Arial";
      ctx.textAlign = "center";
      ctx.fillText("VaelenCore", W / 2, 36);
      ctx.font = "12px Arial";
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillText("Transaction Receipt", W / 2, 54);
      ctx.font = "bold 12px Arial";
      ctx.fillStyle = "#ffffff";

      // Rows
      let y = headerH;
      rows.forEach(([label, value]) => {
        const midY = y + rowH / 2 + 4;
        ctx.font = "12px Arial";
        ctx.fillStyle = "#666666";
        ctx.textAlign = "left";
        ctx.fillText(label, 16, midY);
        ctx.font = "bold 12px Arial";
        ctx.fillStyle = "#111111";
        ctx.textAlign = "right";
        ctx.fillText(value, W - 16, midY);
        ctx.strokeStyle = "#f0f0f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(16, y + rowH);
        ctx.lineTo(W - 16, y + rowH);
        ctx.stroke();
        y += rowH;
      });

      // Summary box
      const isCredit = tx.status === "Credit";
      const boxY = y + 12;
      const boxH = 48;
      const bx = 16,
        bw = W - 32,
        r = 8;
      ctx.fillStyle = isCredit ? "#f0faf6" : "#fdf2f2";
      ctx.beginPath();
      ctx.moveTo(bx + r, boxY);
      ctx.lineTo(bx + bw - r, boxY);
      ctx.quadraticCurveTo(bx + bw, boxY, bx + bw, boxY + r);
      ctx.lineTo(bx + bw, boxY + boxH - r);
      ctx.quadraticCurveTo(bx + bw, boxY + boxH, bx + bw - r, boxY + boxH);
      ctx.lineTo(bx + r, boxY + boxH);
      ctx.quadraticCurveTo(bx, boxY + boxH, bx, boxY + boxH - r);
      ctx.lineTo(bx, boxY + r);
      ctx.quadraticCurveTo(bx, boxY, bx + r, boxY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isCredit ? "#1D9E75" : "#E24B4A";
      ctx.font = "bold 18px Arial";
      ctx.textAlign = "center";
      ctx.fillText(
        `${isCredit ? "+" : "-"}${formatCurrency(tx.amount)}`,
        W / 2,
        boxY + 31,
      );

      // Footer
      const footerY = y + summaryH;
      ctx.fillStyle = "#f5f7fa";
      ctx.fillRect(0, footerY, W, footerH);
      ctx.fillStyle = "#999999";
      ctx.font = "10px Arial";
      ctx.textAlign = "center";
      ctx.fillText("VaelenCore", W / 2, footerY + 22);

      const link = document.createElement("a");
      link.download = `receipt-${tx.transactionId}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          disabled={loading}
          className="h-7 w-7"
        >
          <Download className="h-3.5 w-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={downloadPDF}>
          <FileText className="mr-2 h-4 w-4" />
          Download PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={downloadImage}>
          <Image className="mr-2 h-4 w-4" />
          Download Image
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
