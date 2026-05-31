import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId') || '';
    const search = searchParams.get('search') || '';
    const paymentStatus = searchParams.get('paymentStatus') || '';
    const roomType = searchParams.get('roomType') || '';
    const registrationStatus = searchParams.get('registrationStatus') || '';

    const where: Record<string, unknown> = {};

    if (projectId) {
      where.projectId = projectId;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { organization: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { jobTitle: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    if (roomType) {
      where.roomType = roomType;
    }

    if (registrationStatus) {
      where.registrationStatus = registrationStatus;
    }

    const participants = await db.participant.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { registrationNo: 'asc' },
    });

    return NextResponse.json(participants);
  } catch (error) {
    console.error('Error fetching participants:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات المشتركين' },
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

    // Auto-generate registration number within the project
    const lastParticipant = await db.participant.findFirst({
      where: { projectId: body.projectId },
      orderBy: { registrationNo: 'desc' },
      select: { registrationNo: true },
    });

    const registrationNo = lastParticipant ? lastParticipant.registrationNo + 1 : 1;

    // Calculate remaining amount
    const totalAmount = parseFloat(body.totalAmount) || 0;
    const paidAmount = parseFloat(body.paidAmount) || 0;
    const remainingAmount = totalAmount - paidAmount;

    const participant = await db.participant.create({
      data: {
        projectId: body.projectId,
        registrationNo,
        fullName: body.fullName || '',
        phone: body.phone || '',
        email: body.email || '',
        jobTitle: body.jobTitle || '',
        organization: body.organization || '',
        city: body.city || '',
        paymentStatus: body.paymentStatus || 'في الانتظار',
        totalAmount,
        paidAmount,
        remainingAmount,
        lastPaymentDate: body.lastPaymentDate || '',
        paymentMethod: body.paymentMethod || '',
        receiptNo: body.receiptNo || '',
        roomType: body.roomType || 'لا يحتاج غرفة',
        roomNumber: body.roomNumber || '',
        roommate1: body.roommate1 || '',
        roommate2: body.roommate2 || '',
        accommodationNotes: body.accommodationNotes || '',
        checkInDate: body.checkInDate || '',
        checkOutDate: body.checkOutDate || '',
        registrationStatus: body.registrationStatus || 'معلق',
        attendanceStatus: body.attendanceStatus || '',
        certificateStatus: body.certificateStatus || 'لم تصدر',
        notes: body.notes || '',
        registrationDate: body.registrationDate || new Date().toISOString().split('T')[0],
        registeredBy: body.registeredBy || '',
      },
    });

    return NextResponse.json(participant, { status: 201 });
  } catch (error) {
    console.error('Error creating participant:', error);
    return NextResponse.json(
      { error: 'فشل في إنشاء المشترك' },
      { status: 500 }
    );
  }
}
