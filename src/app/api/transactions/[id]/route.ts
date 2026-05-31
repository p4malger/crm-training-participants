import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {};
    const fields = ['type', 'category', 'description', 'date', 'receiptNo', 'paymentMethod', 'notes'];

    for (const field of fields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (body.amount !== undefined) {
      updateData.amount = parseFloat(body.amount) || 0;
    }

    const transaction = await db.transaction.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(transaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json(
      { error: 'فشل في تحديث المعاملة' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await db.transaction.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'تم حذف المعاملة بنجاح' });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return NextResponse.json(
      { error: 'فشل في حذف المعاملة' },
      { status: 500 }
    );
  }
}
