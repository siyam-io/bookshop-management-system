import { Prisma } from "@prisma/client";
import { toNumber } from "@/lib/utils";

/**
 * FIFO batch deduction inside a Prisma transaction.
 * Returns the primary batchId used and weighted average unitCost for COGS calculation.
 */
export async function deductBookStockFIFO(
  tx: Prisma.TransactionClient,
  bookId: string,
  quantity: number
): Promise<{ batchId: string | null; unitCost: number }> {
  const batches = await tx.stockBatch.findMany({
    where: { bookId, remainingQty: { gt: 0 } },
    orderBy: [{ receivedDate: "asc" }, { createdAt: "asc" }],
  });

  const totalAvailable = batches.reduce((acc, b) => acc + b.remainingQty, 0);
  if (totalAvailable < quantity) {
    throw new Error(`Insufficient stock available (requested ${quantity}, available ${totalAvailable}).`);
  }

  let remainingToDeduct = quantity;
  let totalCostAccum = 0;
  let firstBatchId: string | null = null;

  for (const batch of batches) {
    if (remainingToDeduct <= 0) break;
    const take = Math.min(batch.remainingQty, remainingToDeduct);
    if (!firstBatchId) firstBatchId = batch.id;

    await tx.stockBatch.update({
      where: { id: batch.id },
      data: { remainingQty: { decrement: take } },
    });

    totalCostAccum += take * toNumber(batch.costPrice);
    remainingToDeduct -= take;
  }

  return {
    batchId: firstBatchId,
    unitCost: Number((totalCostAccum / quantity).toFixed(2)),
  };
}

/**
 * Restore stock to the original batch (or most recent batch) when an order is cancelled.
 */
export async function restoreBookStock(
  tx: Prisma.TransactionClient,
  bookId: string,
  quantity: number,
  preferredBatchId?: string | null
) {
  if (preferredBatchId) {
    const batch = await tx.stockBatch.findUnique({ where: { id: preferredBatchId } });
    if (batch) {
      await tx.stockBatch.update({
        where: { id: batch.id },
        data: { remainingQty: { increment: quantity } },
      });
      return;
    }
  }

  const latestBatch = await tx.stockBatch.findFirst({
    where: { bookId },
    orderBy: { receivedDate: "desc" },
  });

  if (latestBatch) {
    await tx.stockBatch.update({
      where: { id: latestBatch.id },
      data: { remainingQty: { increment: quantity } },
    });
  }
}
