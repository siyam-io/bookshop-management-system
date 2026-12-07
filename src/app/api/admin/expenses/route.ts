import { NextRequest } from "next/server";
import { ExpenseCategory } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiSuccess, handleApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { expenseCreateSchema } from "@/validators/schemas";
import { toNumber } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as ExpenseCategory | null;

    const expenses = await prisma.expense.findMany({
      where: category ? { category } : undefined,
      orderBy: { date: "desc" },
      include: {
        recordedBy: { select: { name: true } },
      },
    });

    return apiSuccess(
      expenses.map((e) => ({
        ...e,
        amount: toNumber(e.amount),
      }))
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const body = await request.json();
    const data = expenseCreateSchema.parse(body);

    const expense = await prisma.expense.create({
      data: {
        title: data.title.trim(),
        category: data.category,
        amount: data.amount,
        date: new Date(data.date),
        vendor: data.vendor?.trim() || null,
        reference: data.reference?.trim() || null,
        notes: data.notes?.trim() || null,
        recordedById: admin.id,
      },
    });

    await logActivity({
      userId: admin.id,
      action: "CREATE_EXPENSE",
      entityType: "EXPENSE",
      entityId: expense.id,
      description: `Recorded expense "${expense.title}" (${expense.category}) of BDT ${data.amount}.`,
    });

    return apiSuccess({ ...expense, amount: toNumber(expense.amount) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
