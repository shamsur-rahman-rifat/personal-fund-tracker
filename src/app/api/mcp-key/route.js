import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  generateUserApiKey,
  getUserApiKeyStatus,
  revokeUserApiKey,
} from "@/lib/api-key-service";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const status = await getUserApiKeyStatus(userId);
    return NextResponse.json({ success: true, data: status });
  } catch (error) {
    console.error("GET /api/mcp-key error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let name;
    try {
      const body = await request.json();
      name = body?.name;
    } catch {
      // Optional JSON body
    }

    const created = await generateUserApiKey(userId, name);
    return NextResponse.json(
      {
        success: true,
        data: created,
        message: "MCP API key generated successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/mcp-key error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await revokeUserApiKey(userId);
    return NextResponse.json({
      success: true,
      data: result,
      message: "MCP API key revoked successfully",
    });
  } catch (error) {
    console.error("DELETE /api/mcp-key error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
