"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import ApiKey from "@/models/ApiKey";
import { generateApiKey, hashApiKey } from "@/lib/apiKeyHash";

async function getAuthenticatedUserId() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Authentication required. Please sign in.");
  }
  return userId;
}

/**
 * Create a new MCP API key for the current user.
 * The raw key is returned once here and never stored or shown again.
 */
export async function createApiKey(label) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const cleanLabel = (label || "").trim().slice(0, 50) || "MCP Key";
    const { rawKey, keyPrefix } = generateApiKey();

    await ApiKey.create({
      clerkId,
      label: cleanLabel,
      keyHash: hashApiKey(rawKey),
      keyPrefix,
    });

    revalidatePath("/settings");

    return {
      success: true,
      message: "API key created. Copy it now — it won't be shown again.",
      data: { rawKey, label: cleanLabel, keyPrefix },
    };
  } catch (error) {
    console.error("Create API key error:", error);
    return { success: false, message: error.message || "Failed to create API key" };
  }
}

/** List the current user's API keys (never includes the raw key or its hash). */
export async function listApiKeys() {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const keys = await ApiKey.find({ clerkId })
      .select("label keyPrefix lastUsedAt revokedAt createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return { success: true, data: JSON.parse(JSON.stringify(keys)) };
  } catch (error) {
    console.error("List API keys error:", error);
    return { success: false, message: error.message || "Failed to load API keys" };
  }
}

/** Revoke (soft-delete) an API key. Revoked keys stop working immediately. */
export async function revokeApiKey(apiKeyId) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const key = await ApiKey.findOne({ _id: apiKeyId, clerkId });
    if (!key) {
      return { success: false, message: "API key not found" };
    }

    key.revokedAt = new Date();
    await key.save();
    revalidatePath("/settings");

    return { success: true, message: "API key revoked" };
  } catch (error) {
    console.error("Revoke API key error:", error);
    return { success: false, message: error.message || "Failed to revoke API key" };
  }
}
