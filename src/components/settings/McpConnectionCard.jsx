"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Link2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

export default function McpConnectionCard({ fallbackUrl }) {
  const [mcpUrl, setMcpUrl] = useState(fallbackUrl);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState(null);
  const [newApiKey, setNewApiKey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMcpUrl(`${window.location.origin}/mcp`);
    }
    fetchKeyStatus();
  }, []);

  async function fetchKeyStatus() {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/mcp-key");
      const json = await res.json();
      if (res.ok && json.success) {
        setKeyStatus(json.data);
      } else {
        setError(json.error || "Failed to load API key status");
      }
    } catch {
      setError("Failed to load API key status");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerateKey() {
    try {
      setActionLoading(true);
      setError("");
      const res = await fetch("/api/mcp-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Default MCP Key" }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setNewApiKey(json.data.apiKey);
        setKeyStatus({
          hasKey: true,
          keyPrefix: json.data.keyPrefix,
          name: json.data.name,
          createdAt: json.data.createdAt,
          lastUsedAt: null,
        });
      } else {
        setError(json.error || "Failed to generate API key");
      }
    } catch {
      setError("Failed to generate API key");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRevokeKey() {
    try {
      setActionLoading(true);
      setError("");
      const res = await fetch("/api/mcp-key", { method: "DELETE" });
      const json = await res.json();
      if (res.ok && json.success) {
        setNewApiKey(null);
        setKeyStatus({ hasKey: false });
      } else {
        setError(json.error || "Failed to revoke API key");
      }
    } catch {
      setError("Failed to revoke API key");
    } finally {
      setActionLoading(false);
    }
  }

  async function copyText(value, setCopied) {
    try {
      await navigator.clipboard.writeText(value);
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
              Connect any MCP-compatible AI client using your personal API key
              to access your FundTracker transactions and reports.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          API Key Auth
        </span>
      </div>

      {/* MCP Endpoint URL */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-600">
          MCP Server URL
        </label>
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
          <code className="flex-1 text-sm font-mono text-slate-800 truncate px-2">
            {mcpUrl}
          </code>
          <button
            type="button"
            onClick={() => copyText(mcpUrl, setCopiedUrl)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-600 hover:bg-teal-700 text-white transition-colors shrink-0"
          >
            {copiedUrl ? (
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
      </div>

      {/* API Key Management */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-slate-600" />
            <span className="text-sm font-medium text-slate-800">
              Your MCP API Key
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={actionLoading || loading}
              onClick={handleGenerateKey}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${actionLoading ? "animate-spin" : ""}`}
              />
              {keyStatus?.hasKey ? "Regenerate Key" : "Generate API Key"}
            </button>
            {keyStatus?.hasKey && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleRevokeKey}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-50 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Revoke
              </button>
            )}
          </div>
        </div>

        {error && (
          <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {newApiKey && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
            <p className="text-xs font-medium text-amber-900">
              Copy your new API key now — it will not be shown again:
            </p>
            <div className="flex items-center gap-2 bg-white border border-amber-200 rounded-lg p-2">
              <code className="flex-1 text-xs font-mono text-slate-900 break-all px-1">
                {newApiKey}
              </code>
              <button
                type="button"
                onClick={() => copyText(newApiKey, setCopiedKey)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white shrink-0"
              >
                {copiedKey ? (
                  <>
                    <Check className="w-3 h-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copy Key
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {!loading && keyStatus?.hasKey && !newApiKey && (
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <span>
              Active key:{" "}
              <code className="font-mono text-slate-800">
                {keyStatus.keyPrefix}
              </code>
            </span>
            <span className="text-slate-500">
              {keyStatus.lastUsedAt
                ? `Last used: ${new Date(keyStatus.lastUsedAt).toLocaleString()}`
                : "Not used yet"}
            </span>
          </div>
        )}

        {!loading && !keyStatus?.hasKey && (
          <p className="text-xs text-slate-500">
            No active API key yet. Click &ldquo;Generate API Key&rdquo; to
            create one.
          </p>
        )}
      </div>

      <p className="text-xs text-slate-500 leading-relaxed">
        Pass your key in the{" "}
        <code className="font-mono text-slate-700">
          Authorization: Bearer &lt;your_api_key&gt;
        </code>{" "}
        or <code className="font-mono text-slate-700">x-api-key</code> header.
        Each key only grants access to your own transactions and reports.
      </p>
    </div>
  );
}
