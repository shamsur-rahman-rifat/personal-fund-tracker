"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Link2, ShieldCheck } from "lucide-react";

export default function McpConnectionCard({ fallbackUrl }) {
  const [mcpUrl, setMcpUrl] = useState(fallbackUrl);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMcpUrl(`${window.location.origin}/mcp`);
    }
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(mcpUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">
              MCP Server Connection
            </h3>
            <p className="text-sm text-slate-500">
              Connect any MCP-compatible AI client (Claude, Cursor, ChatGPT,
              MCP Inspector) to manage your FundTracker account securely via
              Clerk OAuth.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          Clerk OAuth
        </span>
      </div>

      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
        <code className="flex-1 text-sm font-mono text-slate-800 truncate px-2">
          {mcpUrl}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-600 hover:bg-teal-700 text-white transition-colors shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Link
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        When connecting, your MCP client will redirect you to sign in with
        Clerk. Each user only has access to their own transactions, dashboard
        summary, and reports.
      </p>
    </div>
  );
}
