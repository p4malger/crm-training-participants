import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId') || '';
    const type = searchParams.get('type') || '';
    const category = searchParams.get('category') || '';

    if (!projectId) {
      return NextResponse.json(
        { error: 'معرف المشروع مطلوب' },
        { status: 400 }
      );
    }

    const where: Record<string, unknown> = { projectId };

    if (type) {
      where.type = type;
    }

    if (category) {
      where.category = category;
    }

    const transactions = await db.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات المعاملات' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.projectId) {
      return NextResponse.json(
        { error: 'معرف المشروع مطلوب' },
        { status: 400 }
      );
    }

    if (!body.description?.trim()) {
      return NextResponse.json(
        { error: 'الوصف مطلوب' },
        { status: 400 }
      );
    }

    if (!body.amount || body.amount <= 0) {
      return NextResponse.json(
        { error: 'المبلغ مطلوب ويجب أن يكون أكبر من صفر' },
        { status: 400 }
      );
    }

    const transaction = await db.transaction.create({
      data: {
        projectId: body.projectId,
        type: body.type || 'مدخول',
        category: body.category || '',
        description: body.description.trim(),
        amount: parseFloat(body.amount) || 0,
        date: body.date || new Date().toISOString().split('T')[0],
        receiptNo: body.receiptNo || '',
        paymentMethod: body.paymentMethod || '',
        notes: body.notes || '',
      },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error('Error creating transaction:', error);
    return NextResponse.json(
      { error: 'فشل في إنشاء المعاملة' },
      { status: 500 }
    );
  }
}
