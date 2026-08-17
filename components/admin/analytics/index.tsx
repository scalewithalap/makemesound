"use client";

import React, { useState } from "react";
import { Download, Search, Info, Calendar, User, Eye } from "lucide-react";

export interface LoggedEvent {
  id: string;
  userId: string | null;
  email: string | null;
  eventType: string;
  eventData: Record<string, unknown>;
  sessionId: string | null;
  createdAt: string;
}

interface AnalyticsClientProps {
  initialEvents: LoggedEvent[];
}

export default function AnalyticsClient({
  initialEvents,
}: AnalyticsClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [viewingData, setViewingData] = useState<LoggedEvent | null>(null);

  // Extract unique event types for filter dropdown
  const uniqueTypes = Array.from(
    new Set(initialEvents.map((e) => e.eventType)),
  );

  // Client-side search and filter logic
  const filteredEvents = initialEvents.filter((e) => {
    const matchesSearch =
      e.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.email && e.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (e.id && e.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      JSON.stringify(e.eventData)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesType = filterType === "all" || e.eventType === filterType;

    return matchesSearch && matchesType;
  });

  // Export to CSV helper
  const handleExportCSV = () => {
    const headers = [
      "Event ID",
      "Timestamp (UTC)",
      "User ID",
      "User Email",
      "Event Type",
      "Session ID",
      "Event Data",
    ];
    const rows = filteredEvents.map((e) => [
      e.id,
      e.createdAt,
      e.userId || "anonymous",
      e.email || "anonymous",
      e.eventType,
      e.sessionId || "none",
      JSON.stringify(e.eventData),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","),
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `mms_analytics_events_${new Date().toISOString().split("T")[0]}.csv`,
    );
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Controls: Search, Filter, Export */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search events by type, email, or data content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-950/40 border border-zinc-900 focus:border-violet-650 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all"
          />
        </div>

        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Event Type:
            </span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3.5 py-2.5 bg-zinc-950/45 border border-zinc-900 focus:border-violet-650 text-xs text-zinc-300 rounded-xl focus:outline-none"
            >
              <option value="all">All Events</option>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExportCSV}
            disabled={filteredEvents.length === 0}
            className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 hover:text-white border border-zinc-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Events Feed Table */}
      <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-950/60 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                <th className="p-4 sm:p-5">Timestamp</th>
                <th className="p-4 sm:p-5">Event Type</th>
                <th className="p-4 sm:p-5">User Profile</th>
                <th className="p-4 sm:p-5">Session ID</th>
                <th className="p-4 sm:p-5">Payload Snippet</th>
                <th className="p-4 sm:p-5 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/60 text-xs text-zinc-300">
              {filteredEvents.length > 0 ? (
                filteredEvents.map((e) => (
                  <tr
                    key={e.id}
                    className="hover:bg-zinc-900/30 transition-colors"
                  >
                    {/* Timestamp */}
                    <td className="p-4 sm:p-5 text-zinc-400 font-sans text-[11px] whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-zinc-650" />
                        {formatDate(e.createdAt)}
                      </div>
                    </td>

                    {/* Event Type Badge */}
                    <td className="p-4 sm:p-5 font-bold">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-sans tracking-wider border ${
                          e.eventType.startsWith("transformation.")
                            ? "bg-violet-950/30 border-violet-900/30 text-violet-400"
                            : e.eventType.startsWith("upgrade.")
                              ? "bg-emerald-950/30 border-emerald-900/30 text-emerald-400"
                              : e.eventType.startsWith("streak.")
                                ? "bg-amber-950/30 border-amber-900/30 text-amber-400"
                                : "bg-zinc-800/30 border-zinc-700/30 text-zinc-400"
                        }`}
                      >
                        {e.eventType}
                      </span>
                    </td>

                    {/* User Profile Info */}
                    <td className="p-4 sm:p-5 max-w-[200px] truncate">
                      {e.userId ? (
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-zinc-600" />
                          <span
                            className="truncate"
                            title={e.email || "No Email"}
                          >
                            {e.email || e.userId}
                          </span>
                        </div>
                      ) : (
                        <span className="text-zinc-600 italic">Anonymous</span>
                      )}
                    </td>

                    {/* Session ID */}
                    <td className="p-4 sm:p-5 text-zinc-500 font-sans text-[10px] truncate max-w-[120px]">
                      {e.sessionId || "none"}
                    </td>

                    {/* Event Data Preview */}
                    <td className="p-4 sm:p-5 max-w-xs truncate text-zinc-400 font-sans text-[10px]">
                      {JSON.stringify(e.eventData)}
                    </td>

                    {/* Action View JSON */}
                    <td className="p-4 sm:p-5 text-right">
                      <button
                        onClick={() => setViewingData(e)}
                        className="p-1.5 bg-zinc-900 hover:bg-zinc-850 hover:text-white border border-zinc-800 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1"
                        title="View payload"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-zinc-550 italic"
                  >
                    No analytics events matching search parameters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Inspection Modal */}
      {viewingData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 select-none animate-fade-in">
          {/* Glass overlay */}
          <div
            className="absolute inset-0 bg-zinc-950/45 backdrop-blur-md transition-opacity duration-300"
            onClick={() => setViewingData(null)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-2xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-2xl rounded-3xl p-6 sm:p-8 flex flex-col max-h-[85vh] transform scale-100 transition-all duration-300 ease-out animate-scale-up">
            {/* Header */}
            <div className="mb-5 space-y-1">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] uppercase font-sans tracking-wider bg-violet-950/30 border border-violet-900/30 text-violet-400">
                {viewingData.eventType}
              </span>
              <h3 className="text-base font-bold text-white font-sans mt-1">
                Event ID: {viewingData.id}
              </h3>
              <p className="text-[10px] text-zinc-550">
                Logged on {formatDate(viewingData.createdAt)}
              </p>
            </div>

            {/* JSON Viewer */}
            <div className="flex-1 overflow-y-auto bg-black/60 border border-zinc-900 rounded-2xl p-4 font-sans text-[11px] text-violet-300 leading-relaxed max-h-[400px]">
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(viewingData.eventData, null, 2)}
              </pre>
            </div>

            {/* Bottom info banner */}
            <div className="mt-4 flex items-center gap-2 text-[10px] text-zinc-500 border-t border-zinc-900/60 pt-4">
              <Info className="w-3.5 h-3.5 text-zinc-650" />
              <span>
                User Email: {viewingData.email || "anonymous"} • Session ID:{" "}
                {viewingData.sessionId || "none"}
              </span>
            </div>

            {/* Close action */}
            <button
              onClick={() => setViewingData(null)}
              className="mt-6 w-full py-2.5 bg-zinc-900 hover:bg-zinc-850 text-white font-semibold text-xs border border-zinc-800 rounded-xl transition-colors cursor-pointer text-center"
            >
              Close Inspector
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
