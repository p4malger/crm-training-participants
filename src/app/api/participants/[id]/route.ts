import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const participant = await db.participant.findUnique({
      where: { id },
    });

    if (!participant) {
      return NextResponse.json(
        { error: 'المشترك غير موجود' },
        { status: 404 }
      );
    }

    return NextResponse.json(participant);
  } catch (error) {
    console.error('Error fetching participant:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات المشترك' },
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

    // Calculate remaining amount
    const totalAmount = body.totalAmount !== undefined ? parseFloat(body.totalAmount) || 0 : undefined;
    const paidAmount = body.paidAmount !== undefined ? parseFloat(body.paidAmount) || 0 : undefined;

    const updateData: Record<string, unknown> = {};

    // Only update fields that are provided
    const fields = [
      'fullName', 'phone', 'email', 'jobTitle', 'organization', 'city',
      'paymentStatus', 'lastPaymentDate', 'paymentMethod', 'receiptNo',
      'roomType', 'roomNumber', 'roommate1', 'roommate2', 'accommodationNotes',
      'checkInDate', 'checkOutDate',
      'registrationStatus', 'attendanceStatus', 'certificateStatus',
      'notes', 'registrationDate', 'registeredBy',
    ];

    for (const field of fields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (totalAmount !== undefined) {
      updateData.totalAmount = totalAmount;
    }
    if (paidAmount !== undefined) {
      updateData.paidAmount = paidAmount;
    }

    // Calculate remaining
    if (totalAmount !== undefined || paidAmount !== undefined) {
      const current = await db.participant.findUnique({ where: { id } });
      if (current) {
        const t = totalAmount !== undefined ? totalAmount : current.totalAmount;
        const p = paidAmount !== undefined ? paidAmount : current.paidAmount;
        updateData.remainingAmount = t - p;
      }
    }

    const participant = await db.participant.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(participant);
  } catch (error) {
    console.error('Error updating participant:', error);
    return NextResponse.json(
      { error: 'فشل في تحديث بيانات المشترك' },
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

    await db.participant.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'تم حذف المشترك بنجاح' });
  } catch (error) {
    console.error('Error deleting participant:', error);
    return NextResponse.json(
      { error: 'فشل في حذف المشترك' },
      { status: 500 }
    );
  }
}
