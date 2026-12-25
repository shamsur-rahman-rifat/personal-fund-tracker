"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Plus, Trash2, Copy, Check } from "lucide-react";
import { createApiKey, revokeApiKey } from "@/actions/apiKeys";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

function formatDate(value) {
  if (!value) return "Never";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ApiKeyManager({ initialKeys = [] }) {
  const router = useRouter();
  const [keys, setKeys] = useState(initialKeys);
  const [label, setLabel] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [revokingId, setRevokingId] = useState(null);
  const [newKey, setNewKey] = useState(null); // { rawKey, label, keyPrefix }
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev.text === text ? { type: "", text: "" } : prev));
    }, 4000);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const res = await createApiKey(label.trim());
      if (res.success) {
        setNewKey(res.data);
        setLabel("");
        router.refresh();
      } else {
        showFeedback("error", res.message || "Failed to create API key");
      }
    } catch {
      showFeedback("error", "An unexpected error occurred");
    } finally {
      setIsCreating(false);
    }
  };

  const handleRevoke = async (id) => {
    setRevokingId(id);
    try {
      const res = await revokeApiKey(id);
      if (res.success) {
        setKeys((prev) =>
          prev.map((k) => (k._id === id ? { ...k, revokedAt: new Date().toISOString() } : k))
        );
        showFeedback("success", res.message);
      } else {
        showFeedback("error", res.message || "Failed to revoke API key");
      }
    } catch {
      showFeedback("error", "An unexpected error occurred");
    } finally {
      setRevokingId(null);
    }
  };

  const handleCopy = async () => {
    if (!newKey) return;
    await navigator.clipboard.writeText(newKey.rawKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const closeNewKeyModal = () => {
    setNewKey(null);
    setCopied(false);
    setKeys((prev) => [
      {
        _id: `temp-${Date.now()}`,
        label: newKey.label,
        keyPrefix: newKey.keyPrefix,
        createdAt: new Date().toISOString(),
        lastUsedAt: null,
        revokedAt: null,
      },
      ...prev,
    ]);
    router.refresh();
  };

  return (
    <div className="card p-4 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-teal-700" aria-hidden="true" />
            MCP API Keys
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate a personal key and use it as a Bearer token to connect your own MCP client —
            it will only ever see and change your own data.
          </p>
        </div>
      </div>

      <form onSubmit={handleCreate} className="flex gap-2 flex-wrap">
        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Key label (e.g. Claude Desktop)"
          maxLength={50}
          className="flex-1 min-w-[180px] px-3 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-teal-500 focus:outline-none"
        />
        <Button type="submit" size="md" isLoading={isCreating}>
          <Plus className="w-4 h-4" aria-hidden="true" />
          Generate Key
        </Button>
      </form>

      {feedback.text && (
        <p className={feedback.type === "error" ? "text-sm text-rose-600" : "text-sm text-emerald-600"}>
          {feedback.text}
        </p>
      )}

      <div className="divide-y divide-slate-100">
        {keys.length === 0 && (
          <p className="text-sm text-slate-500 py-2">No API keys yet.</p>
        )}
        {keys.map((k) => (
          <div key={k._id} className="py-3 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-sm font-medium text-slate-900">
                {k.label} <span className="text-slate-400 font-mono text-xs">{k.keyPrefix}…</span>
              </p>
              <p className="text-xs text-slate-500">
                Created {formatDate(k.createdAt)} · Last used {formatDate(k.lastUsedAt)}
                {k.revokedAt && <span className="text-rose-600 font-medium"> · Revoked</span>}
              </p>
            </div>
            {!k.revokedAt && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={revokingId === k._id}
                onClick={() => handleRevoke(k._id)}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Revoke
              </Button>
            )}
          </div>
        ))}
      </div>

      <Modal isOpen={!!newKey} onClose={closeNewKeyModal} title="Your new API key" size="md">
        {newKey && (
          <div className="space-y-4">
            <p className="text-sm text-rose-600 font-medium">
              Copy this key now — for your security, it won't be shown again.
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono break-all">
                {newKey.rawKey}
              </code>
              <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-slate-500">
              Use it in your MCP client as:{" "}
              <code className="font-mono bg-slate-50 px-1 rounded">
                Authorization: Bearer {newKey.keyPrefix}…
              </code>
            </p>
            <Button type="button" className="w-full" onClick={closeNewKeyModal}>
              Done
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
