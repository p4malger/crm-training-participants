import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'xlsx';
    const lang = searchParams.get('lang') || 'ar';
    const projectId = searchParams.get('projectId') || '';

    const where: Record<string, unknown> = {};
    if (projectId) {
      where.projectId = projectId;
    }

    const participants = await db.participant.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { registrationNo: 'asc' },
    });

    // Column headers based on language
    const headers: Record<string, Record<string, string>> = {
      ar: {
        registrationNo: 'رقم التسجيل',
        fullName: 'الاسم الكامل',
        phone: 'الهاتف',
        email: 'البريد الإلكتروني',
        jobTitle: 'المسمى الوظيفي',
        organization: 'المؤسسة',
        city: 'المدينة',
        paymentStatus: 'حالة الدفع',
        totalAmount: 'المبلغ الإجمالي',
        paidAmount: 'المبلغ المدفوع',
        remainingAmount: 'المبلغ المتبقي',
        lastPaymentDate: 'تاريخ آخر دفعة',
        paymentMethod: 'طريقة الدفع',
        receiptNo: 'رقم الإيصال',
        roomType: 'نوع الغرفة',
        roomNumber: 'رقم الغرفة',
        roommate1: 'رفيق الغرفة 1',
        roommate2: 'رفيق الغرفة 2',
        accommodationNotes: 'ملاحظات السكن',
        checkInDate: 'تاريخ الوصول',
        checkOutDate: 'تاريخ المغادرة',
        registrationStatus: 'حالة التسجيل',
        attendanceStatus: 'حالة الحضور',
        certificateStatus: 'حالة الشهادات',
        notes: 'ملاحظات',
        registrationDate: 'تاريخ التسجيل',
        registeredBy: 'مسجل بواسطة',
      },
      fr: {
        registrationNo: "N° d'inscription",
        fullName: 'Nom complet',
        phone: 'Téléphone',
        email: 'Email',
        jobTitle: 'Poste',
        organization: 'Organisme',
        city: 'Ville',
        paymentStatus: 'État du paiement',
        totalAmount: 'Montant total',
        paidAmount: 'Montant payé',
        remainingAmount: 'Montant restant',
        lastPaymentDate: 'Date du dernier paiement',
        paymentMethod: 'Mode de paiement',
        receiptNo: 'N° de reçu',
        roomType: 'Type de chambre',
        roomNumber: 'N° de chambre',
        roommate1: 'Colocataire 1',
        roommate2: 'Colocataire 2',
        accommodationNotes: "Notes d'hébergement",
        checkInDate: "Date d'arrivée",
        checkOutDate: 'Date de départ',
        registrationStatus: "État d'inscription",
        attendanceStatus: 'État de présence',
        certificateStatus: 'État du certificat',
        notes: 'Remarques',
        registrationDate: "Date d'inscription",
        registeredBy: 'Enregistré par',
      },
    };

    const h = headers[lang] || headers.ar;
    const fieldOrder = [
      'registrationNo', 'fullName', 'phone', 'email', 'jobTitle', 'organization', 'city',
      'paymentStatus', 'totalAmount', 'paidAmount', 'remainingAmount', 'lastPaymentDate',
      'paymentMethod', 'receiptNo', 'roomType', 'roomNumber', 'roommate1', 'roommate2',
      'accommodationNotes', 'checkInDate', 'checkOutDate', 'registrationStatus',
      'attendanceStatus', 'certificateStatus', 'notes', 'registrationDate', 'registeredBy',
    ];

    if (format === 'csv') {
      // CSV export
      const headerRow = fieldOrder.map((f) => `"${h[f]}"`).join(',');
      const dataRows = participants.map((p) =>
        fieldOrder
          .map((f) => {
            const val = p[f as keyof typeof p];
            if (val === null || val === undefined) return '""';
            if (typeof val === 'string') return `"${val.replace(/"/g, '""')}"`;
            return `"${val}"`;
          })
          .join(',')
      );
      const csv = [headerRow, ...dataRows].join('\n');
      const bom = '\uFEFF';
      return new NextResponse(bom + csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="participants_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    // XLSX export using xlsx library
    const XLSX = await import('xlsx');
    const rows = participants.map((p) => {
      const row: Record<string, unknown> = {};
      fieldOrder.forEach((f) => {
        row[h[f]] = p[f as keyof typeof p];
      });
      return row;
    });

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);

    // Set column widths
    const colWidths = fieldOrder.map((f) => {
      const maxLen = Math.max(
        h[f].length,
        ...participants.map((p) => String(p[f as keyof typeof p] || '').length)
      );
      return { wch: Math.min(Math.max(maxLen + 2, 10), 40) };
    });
    ws['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(wb, ws, lang === 'ar' ? 'المشتركون' : 'Participants');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

    return new NextResponse(buf, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="participants_${new Date().toISOString().split('T')[0]}.xlsx"`,
      },
    });
  } catch (error) {
    console.error('Error exporting participants:', error);
    return NextResponse.json(
      { error: 'فشل في تصدير البيانات' },
      { status: 500 }
    );
  }
}
