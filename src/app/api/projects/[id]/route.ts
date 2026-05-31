import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await db.project.findUnique({
      where: { id },
      include: {
        _count: {
          select: { participants: true, transactions: true },
        },
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: 'المشروع غير موجود' },
        { status: 404 }
      );
    }

    // Get financial summary
    const participants = await db.participant.findMany({
      where: { projectId: id },
    });
    const transactions = await db.transaction.findMany({
      where: { projectId: id },
    });

    const totalPaidByParticipants = participants.reduce((sum, p) => sum + p.paidAmount, 0);
    const totalAmountByParticipants = participants.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalRemaining = participants.reduce((sum, p) => sum + p.remainingAmount, 0);
    const totalIncomeFromTransactions = transactions
      .filter(t => t.type === 'مدخول')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpensesFromTransactions = transactions
      .filter(t => t.type === 'مصروف')
      .reduce((sum, t) => sum + t.amount, 0);

    return NextResponse.json({
      ...project,
      stats: {
        totalParticipants: participants.length,
        totalPaidByParticipants,
        totalAmountByParticipants,
        totalRemaining,
        totalIncomeFromTransactions,
        totalExpensesFromTransactions,
        netProfit: totalPaidByParticipants + totalIncomeFromTransactions - totalExpensesFromTransactions,
      },
    });
  } catch (error) {
    console.error('Error fetching project:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات المشروع' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {};
    const fields = ['name', 'description', 'startDate', 'endDate', 'location', 'trainer', 'status'];

    for (const field of fields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const project = await db.project.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json(
      { error: 'فشل في تحديث المشروع' },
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

    await db.project.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'تم حذف المشروع بنجاح' });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json(
      { error: 'فشل في حذف المشروع' },
      { status: 500 }
    );
  }
}
