import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId') || '';

    if (!projectId) {
      return NextResponse.json({
        totalParticipants: 0,
        paymentStatus: { paidInFull: 0, paidDeposit: 0, notPaid: 0, pending: 0 },
        rooms: { single: 0, double: 0, triple: 0, noRoom: 0, singleRoomCount: 0, doubleRoomCount: 0, tripleRoomCount: 0, totalRooms: 0 },
        financial: { totalAmount: 0, totalPaid: 0, totalRemaining: 0, collectionRate: 0 },
        registration: { confirmed: 0, suspended: 0, cancelled: 0 },
        certificates: { issued: 0, notIssued: 0, excluded: 0 },
        transactions: { totalIncome: 0, totalExpenses: 0, netProfit: 0, registrationIncome: 0 },
      });
    }

    const participants = await db.participant.findMany({
      where: { projectId },
    });

    const transactions = await db.transaction.findMany({
      where: { projectId },
    });

    // Payment status counts
    const totalParticipants = participants.length;
    const paidInFull = participants.filter(p => p.paymentStatus === 'تم الدفع كاملاً').length;
    const paidDeposit = participants.filter(p => p.paymentStatus === 'دفع جزئي (عربون)').length;
    const notPaid = participants.filter(p => p.paymentStatus === 'لم يدفع').length;
    const pending = participants.filter(p => p.paymentStatus === 'في الانتظار').length;

    // Room counts
    const singleRooms = participants.filter(p => p.roomType === 'غرفة فردية').length;
    const doubleRooms = participants.filter(p => p.roomType === 'غرفة ثنائية').length;
    const tripleRooms = participants.filter(p => p.roomType === 'غرفة ثلاثية').length;
    const noRoom = participants.filter(p => p.roomType === 'لا يحتاج غرفة').length;

    // Calculate actual rooms needed
    const singleRoomCount = participants.filter(p => p.roomType === 'غرفة فردية').length;
    const doubleRoomParticipants = participants.filter(p => p.roomType === 'غرفة ثنائية');
    const tripleRoomParticipants = participants.filter(p => p.roomType === 'غرفة ثلاثية');

    // Group by room number for double rooms
    const doubleRoomNumbers = new Set(
      doubleRoomParticipants
        .filter(p => p.roomNumber)
        .map(p => p.roomNumber)
    );
    const doubleRoomCount = Math.max(
      doubleRoomNumbers.size,
      Math.ceil(doubleRoomParticipants.length / 2)
    );

    // Group by room number for triple rooms
    const tripleRoomNumbers = new Set(
      tripleRoomParticipants
        .filter(p => p.roomNumber)
        .map(p => p.roomNumber)
    );
    const tripleRoomCount = Math.max(
      tripleRoomNumbers.size,
      Math.ceil(tripleRoomParticipants.length / 3)
    );

    const totalRooms = singleRoomCount + doubleRoomCount + tripleRoomCount;

    // Financial summary - from participants
    const totalAmount = participants.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalPaid = participants.reduce((sum, p) => sum + p.paidAmount, 0);
    const totalRemaining = participants.reduce((sum, p) => sum + p.remainingAmount, 0);
    const collectionRate = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

    // Financial summary - from transactions
    const totalIncomeFromTransactions = transactions
      .filter(t => t.type === 'مدخول')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpensesFromTransactions = transactions
      .filter(t => t.type === 'مصروف')
      .reduce((sum, t) => sum + t.amount, 0);

    // Registration status counts
    const confirmed = participants.filter(p => p.registrationStatus === 'مؤكد').length;
    const suspended = participants.filter(p => p.registrationStatus === 'معلق').length;
    const cancelled = participants.filter(p => p.registrationStatus === 'ملغي').length;

    // Certificate status counts
    const certificatesIssued = participants.filter(p => p.certificateStatus === 'صدرت').length;
    const certificatesNotIssued = participants.filter(p => p.certificateStatus === 'لم تصدر').length;
    const certificatesExcluded = participants.filter(p => p.certificateStatus === 'مستبعد').length;

    return NextResponse.json({
      totalParticipants,
      paymentStatus: {
        paidInFull,
        paidDeposit,
        notPaid,
        pending,
      },
      rooms: {
        single: singleRooms,
        double: doubleRooms,
        triple: tripleRooms,
        noRoom,
        singleRoomCount,
        doubleRoomCount,
        tripleRoomCount,
        totalRooms,
      },
      financial: {
        totalAmount,
        totalPaid,
        totalRemaining,
        collectionRate: Math.round(collectionRate * 100) / 100,
      },
      registration: {
        confirmed,
        suspended,
        cancelled,
      },
      certificates: {
        issued: certificatesIssued,
        notIssued: certificatesNotIssued,
        excluded: certificatesExcluded,
      },
      transactions: {
        totalIncome: totalIncomeFromTransactions,
        totalExpenses: totalExpensesFromTransactions,
        netProfit: totalPaid + totalIncomeFromTransactions - totalExpensesFromTransactions,
        registrationIncome: totalPaid,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      { error: 'فشل في جلب بيانات لوحة التحكم' },
      { status: 500 }
    );
  }
}
