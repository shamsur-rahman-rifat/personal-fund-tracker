"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import {
  addPlatform,
  updatePlatform,
  deletePlatform,
} from "@/actions/platforms";
import { CHART_COLORS, PLATFORM_ICONS } from "@/constants";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

export default function PlatformManager({ initialPlatforms = [] }) {
  const router = useRouter();
  const [platforms, setPlatforms] = useState(initialPlatforms);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("💳");
  const [color, setColor] = useState(CHART_COLORS[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Edit state
  const [editingPlatform, setEditingPlatform] = useState(null);
  const [editName, setEditName] = useState("");
  const [editIcon, setEditIcon] = useState("💳");
  const [editColor, setEditColor] = useState(CHART_COLORS[0]);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete state
  const [deletingId, setDeletingId] = useState(null);

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev.text === text ? { type: "", text: "" } : prev));
    }, 4000);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showFeedback("error", "Please enter a platform name");
      return;
    }

    setIsAdding(true);
    try {
      const res = await addPlatform({
        name: name.trim(),
        label: name.trim(),
        icon,
        color,
      });
      if (res.success) {
        setPlatforms(res.data);
        setName("");
        setIcon("💳");
        setColor(CHART_COLORS[res.data.length % CHART_COLORS.length]);
        showFeedback("success", res.message);
        router.refresh();
      } else {
        showFeedback("error", res.message || "Failed to add platform");
      }
    } catch {
      showFeedback("error", "An unexpected error occurred");
    } finally {
      setIsAdding(false);
    }
  };

  const openEditModal = (platform) => {
    setEditingPlatform(platform);
    setEditName(platform.label || platform.value);
    setEditIcon(platform.icon || "💳");
    setEditColor(platform.color || CHART_COLORS[0]);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingPlatform) return;
    if (!editName.trim()) {
      showFeedback("error", "Platform name cannot be empty");
      return;
    }

    setIsSavingEdit(true);
    try {
      const res = await updatePlatform(editingPlatform._id, {
        name: editName.trim(),
        label: editName.trim(),
        icon: editIcon,
        color: editColor,
      });
      if (res.success) {
        setPlatforms(res.data);
        setEditingPlatform(null);
        showFeedback("success", res.message);
        router.refresh();
      } else {
        showFeedback("error", res.message || "Failed to update platform");
      }
    } catch {
      showFeedback("error", "An unexpected error occurred");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (platformId) => {
    setDeletingId(platformId);
    try {
      const res = await deletePlatform(platformId);
      if (res.success) {
        setPlatforms(res.data);
        showFeedback("success", res.message);
        router.refresh();
      } else {
        showFeedback("error", res.message || "Failed to remove platform");
      }
    } catch {
      showFeedback("error", "An unexpected error occurred");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {feedback.text && (
        <div
          className={cn(
            "px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between",
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          )}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ type: "", text: "" })}
            className="p-0.5 rounded hover:bg-black/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Add Platform Card */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-900 mb-1">Add New Platform</h3>
        <p className="text-xs text-slate-500 mb-4">
          New platforms automatically appear in your transaction forms, filters, and distribution charts.
        </p>

        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label htmlFor="platform-name" className="label-base">
              Platform Name
            </label>
            <input
              id="platform-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Upay, City Bank, PayPal..."
              maxLength={50}
              className="input-base"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-base">
                Icon
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PLATFORM_ICONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setIcon(em)}
                    className={cn(
                      "w-9 h-9 rounded-lg border text-base flex items-center justify-center transition-all",
                      icon === em
                        ? "border-teal-500 bg-teal-50 ring-2 ring-teal-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    )}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-base">
                Chart Color
              </label>
              <div className="flex flex-wrap gap-2 items-center">
                {CHART_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform",
                      color === c
                        ? "border-slate-900 scale-110"
                        : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: c }}
                    title={c}
                  >
                    {color === c && <Check className="w-3.5 h-3.5 text-white drop-shadow" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Preview:</span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700"
                style={{ boxShadow: `inset 0 0 0 1px ${color}25` }}
              >
                <span>{icon}</span>
                <span>{name.trim() || "New Platform"}</span>
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: color }}
                />
              </span>
            </div>

            <Button type="submit" isLoading={isAdding}>
              <Plus className="w-4 h-4" />
              Add Platform
            </Button>
          </div>
        </form>
      </div>

      {/* Existing Platforms List */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-900">Your Platforms</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {platforms.length} active platform{platforms.length !== 1 ? "s" : ""} controlling your fund distribution
            </p>
          </div>
        </div>

        {platforms.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-500">
              No platforms configured yet. Add your first payment platform above to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {platforms.map((p) => (
              <div
                key={p._id || p.value}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg border border-slate-200 bg-white shrink-0"
                    style={{
                      boxShadow: `inset 0 0 0 2px ${p.color || "#14b8a6"}22`,
                    }}
                  >
                    {p.icon || "💳"}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-slate-900 text-sm truncate">
                        {p.label || p.value}
                      </p>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: p.color || "#14b8a6" }}
                      />
                    </div>
                    {p.label && p.label !== p.value && (
                      <p className="text-xs text-slate-400 truncate">Key: {p.value}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(p)}
                    className="p-2 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                    title="Edit platform"
                    aria-label={`Edit ${p.label || p.value}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === p._id}
                    onClick={() => handleDelete(p._id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                    title="Remove platform"
                    aria-label={`Remove ${p.label || p.value}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingPlatform}
        onClose={() => setEditingPlatform(null)}
        title="Update Platform"
        size="sm"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label htmlFor="edit-platform-name" className="label-base">
              Platform Name
            </label>
            <input
              id="edit-platform-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              maxLength={50}
              className="input-base"
              required
            />
            <p className="text-xs text-slate-400 mt-1">
              Renaming a platform automatically updates its existing transactions.
            </p>
          </div>

          <div>
            <label className="label-base">Icon</label>
            <div className="flex flex-wrap gap-1.5">
              {PLATFORM_ICONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEditIcon(em)}
                  className={cn(
                    "w-9 h-9 rounded-lg border text-base flex items-center justify-center transition-all",
                    editIcon === em
                      ? "border-teal-500 bg-teal-50 ring-2 ring-teal-500/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  )}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label-base">Chart Color</label>
            <div className="flex flex-wrap gap-2">
              {CHART_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setEditColor(c)}
                  className={cn(
                    "w-7 h-7 rounded-full border-2 flex items-center justify-center transition-transform",
                    editColor === c
                      ? "border-slate-900 scale-110"
                      : "border-transparent hover:scale-105"
                  )}
                  style={{ backgroundColor: c }}
                >
                  {editColor === c && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={() => setEditingPlatform(null)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={isSavingEdit} className="flex-1">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
