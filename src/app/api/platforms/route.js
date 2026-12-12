import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserPlatforms, addPlatform } from "@/actions/platforms";

/**
 * GET /api/platforms
 * Fetch the authenticated user's configured platforms
 */
export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await getUserPlatforms();
  return NextResponse.json(result, { status: result.success ? 200 : 500 });
}

/**
 * POST /api/platforms
 * Add a new platform for the authenticated user
 */
export async function POST(request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = await addPlatform(body);
  return NextResponse.json(result, { status: result.success ? 201 : 400 });
}
