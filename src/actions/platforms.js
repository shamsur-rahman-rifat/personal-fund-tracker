"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import * as platformsService from "@/lib/services/platforms";

async function getAuthenticatedUserId() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Authentication required. Please sign in.");
  }
  return userId;
}

function revalidateAppPaths() {
  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/reports");
  revalidatePath("/platforms");
  revalidatePath("/settings");
}

/**
 * Ensure user record exists (seeded with DEFAULT_PLATFORMS on first access)
 * and return their platforms array.
 */
export async function getUserPlatforms() {
  try {
    const clerkId = await getAuthenticatedUserId();
    const data = await platformsService.listPlatforms(clerkId);
    return { success: true, data };
  } catch (error) {
    console.error("Get user platforms error:", error);
    return {
      success: false,
      message: error.message || "Failed to load platforms",
    };
  }
}

/**
 * Add a new platform to the current user's platforms array
 */
export async function addPlatform({ name, label, icon = "💳", color }) {
  try {
    const clerkId = await getAuthenticatedUserId();
    const platforms = await platformsService.addPlatform(clerkId, { name, label, icon, color });
    revalidateAppPaths();
    return {
      success: true,
      message: `Platform "${(name || label || "").trim()}" added`,
      data: platforms,
    };
  } catch (error) {
    console.error("Add platform error:", error);
    return {
      success: false,
      message: error.message || "Failed to add platform",
    };
  }
}

/**
 * Update an existing platform for the current user.
 * Also syncs historical transactions if the platform identifier changed.
 */
export async function updatePlatform(platformId, { name, label, icon, color }) {
  try {
    const clerkId = await getAuthenticatedUserId();
    const platforms = await platformsService.updatePlatform(clerkId, platformId, {
      name,
      label,
      icon,
      color,
    });
    revalidateAppPaths();
    return {
      success: true,
      message: "Platform updated successfully",
      data: platforms,
    };
  } catch (error) {
    console.error("Update platform error:", error);
    return {
      success: false,
      message: error.message || "Failed to update platform",
    };
  }
}

/**
 * Remove a platform from the current user's platforms array
 */
export async function deletePlatform(platformId) {
  try {
    const clerkId = await getAuthenticatedUserId();
    const { platforms } = await platformsService.deletePlatform(clerkId, platformId);
    revalidateAppPaths();
    return {
      success: true,
      message: "Platform removed successfully",
      data: platforms,
    };
  } catch (error) {
    console.error("Delete platform error:", error);
    return {
      success: false,
      message: error.message || "Failed to delete platform",
    };
  }
}

/**
 * Restore any missing default platforms for the current user
 */
export async function restoreDefaultPlatforms() {
  try {
    const clerkId = await getAuthenticatedUserId();
    const { message, platforms } = await platformsService.restoreDefaultPlatforms(clerkId);
    revalidateAppPaths();
    return {
      success: true,
      message,
      data: platforms,
    };
  } catch (error) {
    console.error("Restore defaults error:", error);
    return {
      success: false,
      message: error.message || "Failed to restore default platforms",
    };
  }
}
