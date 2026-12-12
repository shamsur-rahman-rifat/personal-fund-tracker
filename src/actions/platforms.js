"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { DEFAULT_PLATFORMS, CHART_COLORS } from "@/constants";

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
    await connectDB();

    const user = await User.findOneAndUpdate(
      { clerkId },
      {
        $setOnInsert: {
          clerkId,
          platforms: DEFAULT_PLATFORMS.map((p) => ({ ...p })),
        },
      },
      { upsert: true, new: true }
    ).lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(user.platforms || [])),
    };
  } catch (error) {
    console.error("Get user platforms error:", error);
    return {
      success: false,
      message: error.message || "Failed to load platforms",
      data: DEFAULT_PLATFORMS,
    };
  }
}

/**
 * Add a new platform to the current user's platforms array
 */
export async function addPlatform({ name, label, icon = "💳", color }) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const cleanName = (name || label || "").trim();
    const cleanLabel = (label || name || "").trim();

    if (!cleanName) {
      return { success: false, message: "Platform name is required" };
    }
    if (cleanName.length > 50) {
      return { success: false, message: "Platform name cannot exceed 50 characters" };
    }

    const user = await User.findOneAndUpdate(
      { clerkId },
      {
        $setOnInsert: {
          clerkId,
          platforms: DEFAULT_PLATFORMS.map((p) => ({ ...p })),
        },
      },
      { upsert: true, new: true }
    );

    const exists = user.platforms.some(
      (p) => p.value.toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      return {
        success: false,
        message: `Platform "${cleanName}" already exists`,
      };
    }

    const assignedColor =
      color || CHART_COLORS[user.platforms.length % CHART_COLORS.length];

    user.platforms.push({
      value: cleanName,
      label: cleanLabel,
      icon: (icon || "💳").trim(),
      color: assignedColor,
    });

    await user.save();
    revalidateAppPaths();

    return {
      success: true,
      message: `Platform "${cleanName}" added`,
      data: JSON.parse(JSON.stringify(user.platforms)),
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
    await connectDB();

    const cleanName = (name || label || "").trim();
    const cleanLabel = (label || name || "").trim();

    if (!cleanName) {
      return { success: false, message: "Platform name is required" };
    }

    const user = await User.findOne({ clerkId });
    if (!user) {
      return { success: false, message: "User profile not found" };
    }

    const target = user.platforms.id(platformId);
    if (!target) {
      return { success: false, message: "Platform not found" };
    }

    const duplicate = user.platforms.some(
      (p) =>
        p._id.toString() !== platformId &&
        p.value.toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      return {
        success: false,
        message: `Platform "${cleanName}" already exists`,
      };
    }

    const oldValue = target.value;
    target.value = cleanName;
    target.label = cleanLabel;
    if (icon !== undefined) target.icon = (icon || "💳").trim();
    if (color !== undefined) target.color = color;

    await user.save();

    // Keep existing transactions and distribution charts in sync on rename
    if (oldValue !== cleanName) {
      await Transaction.updateMany(
        { clerkId, platform: oldValue },
        { $set: { platform: cleanName } }
      );
    }

    revalidateAppPaths();

    return {
      success: true,
      message: "Platform updated successfully",
      data: JSON.parse(JSON.stringify(user.platforms)),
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
    await connectDB();

    const user = await User.findOne({ clerkId });
    if (!user) {
      return { success: false, message: "User profile not found" };
    }

    const target = user.platforms.id(platformId);
    if (!target) {
      return { success: false, message: "Platform not found" };
    }

    user.platforms.pull({ _id: platformId });
    await user.save();
    revalidateAppPaths();

    return {
      success: true,
      message: "Platform removed successfully",
      data: JSON.parse(JSON.stringify(user.platforms)),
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
    await connectDB();

    const user = await User.findOneAndUpdate(
      { clerkId },
      {
        $setOnInsert: {
          clerkId,
          platforms: DEFAULT_PLATFORMS.map((p) => ({ ...p })),
        },
      },
      { upsert: true, new: true }
    );

    const existingValues = new Set(
      user.platforms.map((p) => p.value.toLowerCase())
    );
    let addedCount = 0;

    for (const def of DEFAULT_PLATFORMS) {
      if (!existingValues.has(def.value.toLowerCase())) {
        user.platforms.push({ ...def });
        addedCount++;
      }
    }

    if (addedCount > 0) {
      await user.save();
      revalidateAppPaths();
    }

    return {
      success: true,
      message:
        addedCount > 0
          ? `Restored ${addedCount} default platform${addedCount > 1 ? "s" : ""}`
          : "All default platforms are already present",
      data: JSON.parse(JSON.stringify(user.platforms)),
    };
  } catch (error) {
    console.error("Restore defaults error:", error);
    return {
      success: false,
      message: error.message || "Failed to restore default platforms",
    };
  }
}
