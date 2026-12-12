import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

/**
 * Helper: Verify transaction ownership
 */
async function verifyOwnership(transactionId, userId) {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) {
    return { error: "Transaction not found", status: 404 };
  }
  if (transaction.clerkId !== userId) {
    return { error: "Unauthorized access", status: 403 };
  }
  return { transaction };
}

/**
 * GET /api/transactions/[id]
 * Fetch a single transaction
 */
export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const result = await verifyOwnership(id, userId);

    if (result.error) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ success: true, data: result.transaction });
  } catch (error) {
    console.error("GET /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/transactions/[id]
 * Update a transaction
 */
export async function PUT(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;
    const body = await request.json();

    const ownership = await verifyOwnership(id, userId);
    if (ownership.error) {
      return NextResponse.json(
        { error: ownership.error },
        { status: ownership.status }
      );
    }

    const updated = await Transaction.findByIdAndUpdate(
      id,
      {
        type: body.type,
        amount: parseFloat(body.amount),
        platform: body.platform,
        note: body.note || "",
        transactionDate: new Date(body.transactionDate),
      },
      { new: true, runValidators: true }
    );

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Transaction updated successfully",
    });
  } catch (error) {
    console.error("PUT /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/transactions/[id]
 * Delete a transaction
 */
export async function DELETE(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { id } = await params;

    const ownership = await verifyOwnership(id, userId);
    if (ownership.error) {
      return NextResponse.json(
        { error: ownership.error },
        { status: ownership.status }
      );
    }

    await Transaction.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /api/transactions/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
