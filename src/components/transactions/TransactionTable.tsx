"use client";

import { useState } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DownloadReceiptButton } from "./DownloadReceiptButton";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Search,
  Filter,
  Trash2,
} from "lucide-react";
import type { TransactionData } from "@/types";

interface Props {
  transactions: TransactionData[];
  onDelete?: (id: string) => Promise<void>;
}

export function TransactionTable({ transactions, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "Credit" | "Debit">("all");
  const [displayed, setDisplayed] = useState(30);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = transactions.filter((tx) => {
    const matchesSearch =
      !search ||
      tx.transactionType.toLowerCase().includes(search.toLowerCase()) ||
      tx.referenceCode.toLowerCase().includes(search.toLowerCase()) ||
      (tx.sender || "").toLowerCase().includes(search.toLowerCase()) ||
      (tx.receiver || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "all" || tx.status === filter;
    return matchesSearch && matchesFilter;
  });

  const visible = filtered.slice(0, displayed);

  const handleDelete = async (id: string) => {
    if (!onDelete) return;
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
      setConfirmingId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <CardTitle className="text-base">
            {filtered.length} transactions found
          </CardTitle>
          <div className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search transactions..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-1">
              {(["all", "Credit", "Debit"] as const).map((f) => (
                <Button
                  key={f}
                  size="sm"
                  variant={filter === f ? "default" : "outline"}
                  onClick={() => setFilter(f)}
                  className={filter === f ? "bg-[#0F2D5E]" : ""}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {visible.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Filter className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No transactions found</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b dark:border-gray-800 text-gray-500">
                    <th className="text-left py-3 font-medium">Date</th>
                    <th className="text-left py-3 font-medium">Type</th>
                    <th className="text-left py-3 font-medium">Description</th>
                    <th className="text-left py-3 font-medium">Reference</th>
                    <th className="text-right py-3 font-medium">Amount</th>
                    <th className="text-right py-3 font-medium">Balance</th>
                    <th className="text-center py-3 font-medium">Status</th>
                    <th className="text-center py-3 font-medium">Receipt</th>
                    {onDelete && (
                      <th className="text-center py-3 font-medium">Delete</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((tx) => (
                    <tr
                      key={tx.id}
                      className="border-b last:border-0 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="py-3 text-gray-500 whitespace-nowrap">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3 font-medium whitespace-nowrap">
                        {tx.transactionType}
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400 max-w-[200px] truncate">
                        {tx.status === "Credit"
                          ? `From: ${tx.sender || "—"}`
                          : `To: ${tx.receiver || "—"}`}
                      </td>
                      <td className="py-3 text-gray-500 font-mono text-xs">
                        {tx.referenceCode}
                      </td>
                      <td
                        className={`py-3 text-right font-semibold whitespace-nowrap ${tx.status === "Credit" ? "text-[#1D9E75]" : "text-red-500"}`}
                      >
                        {tx.status === "Credit" ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="py-3 text-right text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {formatCurrency(tx.balanceAfterTransaction)}
                      </td>
                      <td className="py-3 text-center">
                        <Badge
                          variant={
                            tx.status === "Credit" ? "default" : "destructive"
                          }
                          className={
                            tx.status === "Credit" ? "bg-[#1D9E75]" : ""
                          }
                        >
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-center">
                        <DownloadReceiptButton transaction={tx} />
                      </td>
                      {onDelete && (
                        <td className="py-3 text-center">
                          {confirmingId === tx.id ? (
                            <div className="flex items-center gap-1 justify-center">
                              <Button
                                size="sm"
                                variant="destructive"
                                className="h-6 px-2 text-xs"
                                disabled={deletingId === tx.id}
                                onClick={() => handleDelete(tx.id)}
                              >
                                {deletingId === tx.id ? "…" : "Confirm"}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-xs"
                                onClick={() => setConfirmingId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-gray-400 hover:text-red-500"
                              onClick={() => setConfirmingId(tx.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {visible.map((tx) => (
                <div
                  key={tx.id}
                  className="border dark:border-gray-800 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          tx.status === "Credit"
                            ? "bg-green-100 dark:bg-green-950"
                            : "bg-red-100 dark:bg-red-950"
                        }`}
                      >
                        {tx.status === "Credit" ? (
                          <ArrowDownLeft className="h-4 w-4 text-[#1D9E75]" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-sm">
                          {tx.transactionType}
                        </div>
                        <p className="text-xs text-gray-500">
                          {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`font-bold ${tx.status === "Credit" ? "text-[#1D9E75]" : "text-red-500"}`}
                      >
                        {tx.status === "Credit" ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </p>
                      <Badge
                        variant={
                          tx.status === "Credit" ? "default" : "destructive"
                        }
                        className={`text-xs ${tx.status === "Credit" ? "bg-[#1D9E75]" : ""}`}
                      >
                        {tx.status}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 break-words">
                    {tx.status === "Credit"
                      ? `From: ${tx.sender || "—"}`
                      : `To: ${tx.receiver || "—"}`}
                  </p>
                  <div className="text-xs text-gray-500 flex items-center justify-between mt-2">
                    <span>Ref: {tx.referenceCode}</span>
                    <div className="flex items-center gap-1">
                      <DownloadReceiptButton transaction={tx} />
                      {onDelete &&
                        (confirmingId === tx.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="destructive"
                              className="h-6 px-2 text-xs"
                              disabled={deletingId === tx.id}
                              onClick={() => handleDelete(tx.id)}
                            >
                              {deletingId === tx.id ? "…" : "Confirm"}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs"
                              onClick={() => setConfirmingId(null)}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 text-gray-400 hover:text-red-500"
                            onClick={() => setConfirmingId(tx.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {displayed < filtered.length && (
              <div className="text-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => setDisplayed((d) => d + 30)}
                >
                  Load more ({filtered.length - displayed} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
