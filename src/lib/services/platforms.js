import { z } from "zod";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { DEFAULT_PLATFORMS, CHART_COLORS } from "@/constants";
import { parseOrThrow } from "./validate.js";

export const platformInputSchema = z.object({
  name: z.string().trim().min(1, "Platform name is required").max(50).optional(),
  label: z.string().trim().min(1).max(60).optional(),
  icon: z.string().trim().max(10).optional(),
  color: z.string().trim().optional(),
});

async function ensureUser(ownerId) {
  return User.findOneAndUpdate(
    { clerkId: ownerId },
    { $setOnInsert: { clerkId: ownerId, platforms: DEFAULT_PLATFORMS.map((p) => ({ ...p })) } },
    { upsert: true, new: true }
  );
}

export async function listPlatforms(ownerId) {
  await connectDB();
  const user = await ensureUser(ownerId);
  return JSON.parse(JSON.stringify(user.platforms || []));
}

export async function addPlatform(ownerId, rawInput) {
  const { name, label, icon, color } = parseOrThrow(platformInputSchema, rawInput ?? {});
  await connectDB();

  const cleanName = (name || label || "").trim();
  const cleanLabel = (label || name || "").trim();
  if (!cleanName) {
    throw new Error("Platform name is required");
  }
  if (cleanName.length > 50) {
    throw new Error("Platform name cannot exceed 50 characters");
  }

  const user = await ensureUser(ownerId);

  const exists = user.platforms.some((p) => p.value.toLowerCase() === cleanName.toLowerCase());
  if (exists) {
    throw new Error(`Platform "${cleanName}" already exists`);
  }

  const assignedColor = color || CHART_COLORS[user.platforms.length % CHART_COLORS.length];

  user.platforms.push({
    value: cleanName,
    label: cleanLabel,
    icon: (icon || "💳").trim(),
    color: assignedColor,
  });

  await user.save();
  return JSON.parse(JSON.stringify(user.platforms));
}

export async function updatePlatform(ownerId, platformId, rawInput) {
  const { name, label, icon, color } = parseOrThrow(platformInputSchema, rawInput ?? {});
  await connectDB();

  const cleanName = (name || label || "").trim();
  const cleanLabel = (label || name || "").trim();
  if (!cleanName) {
    throw new Error("Platform name is required");
  }

  const user = await User.findOne({ clerkId: ownerId });
  if (!user) {
    throw new Error("User profile not found");
  }

  const target = user.platforms.id(platformId);
  if (!target) {
    throw new Error("Platform not found");
  }

  const duplicate = user.platforms.some(
    (p) => p._id.toString() !== platformId && p.value.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`Platform "${cleanName}" already exists`);
  }

  const oldValue = target.value;
  target.value = cleanName;
  target.label = cleanLabel;
  if (icon !== undefined) target.icon = (icon || "💳").trim();
  if (color !== undefined) target.color = color;

  await user.save();

  // Keep existing transactions and distribution charts in sync on rename
  if (oldValue !== cleanName) {
    await Transaction.updateMany({ clerkId: ownerId, platform: oldValue }, { $set: { platform: cleanName } });
  }

  return JSON.parse(JSON.stringify(user.platforms));
}

export async function deletePlatform(ownerId, platformId) {
  await connectDB();

  const user = await User.findOne({ clerkId: ownerId });
  if (!user) {
    throw new Error("User profile not found");
  }

  const target = user.platforms.id(platformId);
  if (!target) {
    throw new Error("Platform not found");
  }

  user.platforms.pull({ _id: platformId });
  await user.save();

  return { platforms: JSON.parse(JSON.stringify(user.platforms)) };
}

export async function restoreDefaultPlatforms(ownerId) {
  await connectDB();
  const user = await ensureUser(ownerId);

  const existingValues = new Set(user.platforms.map((p) => p.value.toLowerCase()));
  let addedCount = 0;

  for (const def of DEFAULT_PLATFORMS) {
    if (!existingValues.has(def.value.toLowerCase())) {
      user.platforms.push({ ...def });
      addedCount++;
    }
  }

  if (addedCount > 0) {
    await user.save();
  }

  return {
    addedCount,
    message:
      addedCount > 0
        ? `Restored ${addedCount} default platform${addedCount > 1 ? "s" : ""}`
        : "All default platforms are already present",
    platforms: JSON.parse(JSON.stringify(user.platforms)),
  };
}
