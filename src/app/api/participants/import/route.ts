import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

// Mapping from Arabic/French header names to database field names
const fieldMappingAr: Record<string, string> = {
  'رقم التسجيل': 'registrationNo',
  'الاسم الكامل': 'fullName',
  'الهاتف': 'phone',
  'البريد الإلكتروني': 'email',
  'المسمى الوظيفي': 'jobTitle',
  'المؤسسة': 'organization',
  'المدينة': 'city',
  'حالة الدفع': 'paymentStatus',
  'المبلغ الإجمالي': 'totalAmount',
  'المبلغ المدفوع': 'paidAmount',
  'المبلغ المتبقي': 'remainingAmount',
  'تاريخ آخر دفعة': 'lastPaymentDate',
  'طريقة الدفع': 'paymentMethod',
  'رقم الإيصال': 'receiptNo',
  'نوع الغرفة': 'roomType',
  'رقم الغرفة': 'roomNumber',
  'رفيق الغرفة 1': 'roommate1',
  'رفيق الغرفة 2': 'roommate2',
  'ملاحظات السكن': 'accommodationNotes',
  'تاريخ الوصول': 'checkInDate',
  'تاريخ المغادرة': 'checkOutDate',
  'حالة التسجيل': 'registrationStatus',
  'حالة الحضور': 'attendanceStatus',
  'حالة الشهادات': 'certificateStatus',
  'ملاحظات': 'notes',
  'تاريخ التسجيل': 'registrationDate',
  'مسجل بواسطة': 'registeredBy',
};

const fieldMappingFr: Record<string, string> = {
  "N° d'inscription": 'registrationNo',
  'Nom complet': 'fullName',
  'Téléphone': 'phone',
  'Email': 'email',
  'Poste': 'jobTitle',
  'Organisme': 'organization',
  'Ville': 'city',
  'État du paiement': 'paymentStatus',
  'Montant total': 'totalAmount',
  'Montant payé': 'paidAmount',
  'Montant restant': 'remainingAmount',
  'Date du dernier paiement': 'lastPaymentDate',
  'Mode de paiement': 'paymentMethod',
  'N° de reçu': 'receiptNo',
  'Type de chambre': 'roomType',
  'N° de chambre': 'roomNumber',
  'Colocataire 1': 'roommate1',
  'Colocataire 2': 'roommate2',
  "Notes d'hébergement": 'accommodationNotes',
  "Date d'arrivée": 'checkInDate',
  'Date de départ': 'checkOutDate',
  "État d'inscription": 'registrationStatus',
  'État de présence': 'attendanceStatus',
  'État du certificat': 'certificateStatus',
  'Remarques': 'notes',
  "Date d'inscription": 'registrationDate',
  'Enregistré par': 'registeredBy',
};

// Also support English field names for maximum compatibility
const fieldMappingEn: Record<string, string> = {
  'registrationNo': 'registrationNo',
  'Registration No': 'registrationNo',
  'fullName': 'fullName',
  'Full Name': 'fullName',
  'phone': 'phone',
  'Phone': 'phone',
  'email': 'email',
  'Email': 'email',
  'jobTitle': 'jobTitle',
  'Job Title': 'jobTitle',
  'organization': 'organization',
  'Organization': 'organization',
  'city': 'city',
  'City': 'city',
  'paymentStatus': 'paymentStatus',
  'Payment Status': 'paymentStatus',
  'totalAmount': 'totalAmount',
  'Total Amount': 'totalAmount',
  'paidAmount': 'paidAmount',
  'Paid Amount': 'paidAmount',
  'remainingAmount': 'remainingAmount',
  'Remaining Amount': 'remainingAmount',
  'lastPaymentDate': 'lastPaymentDate',
  'Last Payment Date': 'lastPaymentDate',
  'paymentMethod': 'paymentMethod',
  'Payment Method': 'paymentMethod',
  'receiptNo': 'receiptNo',
  'Receipt No': 'receiptNo',
  'roomType': 'roomType',
  'Room Type': 'roomType',
  'roomNumber': 'roomNumber',
  'Room Number': 'roomNumber',
  'roommate1': 'roommate1',
  'Roommate 1': 'roommate1',
  'roommate2': 'roommate2',
  'Roommate 2': 'roommate2',
  'accommodationNotes': 'accommodationNotes',
  'Accommodation Notes': 'accommodationNotes',
  'checkInDate': 'checkInDate',
  'Check In Date': 'checkInDate',
  'checkOutDate': 'checkOutDate',
  'Check Out Date': 'checkOutDate',
  'registrationStatus': 'registrationStatus',
  'Registration Status': 'registrationStatus',
  'attendanceStatus': 'attendanceStatus',
  'Attendance Status': 'attendanceStatus',
  'certificateStatus': 'certificateStatus',
  'Certificate Status': 'certificateStatus',
  'notes': 'notes',
  'Notes': 'notes',
  'registrationDate': 'registrationDate',
  'Registration Date': 'registrationDate',
  'registeredBy': 'registeredBy',
  'Registered By': 'registeredBy',
};

// Merge all mappings
const allFieldMappings: Record<string, string> = {
  ...fieldMappingAr,
  ...fieldMappingFr,
  ...fieldMappingEn,
};

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const mode = (formData.get('mode') as string) || 'append'; // 'append' or 'replace'
    const projectId = (formData.get('projectId') as string) || '';

    if (!projectId) {
      return NextResponse.json({ error: 'معرف المشروع مطلوب' }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: 'لم يتم تحديد ملف' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const XLSX = await import('xlsx');

    let rows: Record<string, unknown>[] = [];

    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.csv')) {
      const text = buffer.toString('utf-8');
      const wb = XLSX.read(text, { type: 'string' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws);
    } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const wb = XLSX.read(buffer, { type: 'buffer' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      rows = XLSX.utils.sheet_to_json(ws);
    } else {
      return NextResponse.json(
        { error: 'صيغة الملف غير مدعومة. استخدم xlsx أو csv' },
        { status: 400 }
      );
    }

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'الملف فارغ أو لا يحتوي على بيانات' },
        { status: 400 }
      );
    }

    // Map header names to field names
    const mappedRows = rows.map((row) => {
      const mapped: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(row)) {
        const fieldName = allFieldMappings[key.trim()] || key.trim();
        mapped[fieldName] = value;
      }
      return mapped;
    });

    // If mode is 'replace', delete all existing participants in the project
    if (mode === 'replace') {
      await db.participant.deleteMany({ where: { projectId } });
    }

    // Get the current max registration number within the project
    const lastParticipant = await db.participant.findFirst({
      where: { projectId },
      orderBy: { registrationNo: 'desc' },
      select: { registrationNo: true },
    });
    let nextRegNo = lastParticipant ? lastParticipant.registrationNo + 1 : 1;

    const results = {
      total: mappedRows.length,
      imported: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const row of mappedRows) {
      try {
        // Skip if no name
        const fullName = String(row.fullName || '').trim();
        if (!fullName) {
          results.skipped++;
          results.errors.push(`صف بدون اسم تم تخطيه`);
          continue;
        }

        // Parse numeric fields
        const totalAmount = parseFloat(String(row.totalAmount)) || 0;
        const paidAmount = parseFloat(String(row.paidAmount)) || 0;
        const remainingAmount = row.remainingAmount
          ? parseFloat(String(row.remainingAmount))
          : totalAmount - paidAmount;

        await db.participant.create({
          data: {
            projectId,
            registrationNo: nextRegNo++,
            fullName,
            phone: String(row.phone || ''),
            email: String(row.email || ''),
            jobTitle: String(row.jobTitle || ''),
            organization: String(row.organization || ''),
            city: String(row.city || ''),
            paymentStatus: String(row.paymentStatus || 'في الانتظار'),
            totalAmount,
            paidAmount,
            remainingAmount,
            lastPaymentDate: String(row.lastPaymentDate || ''),
            paymentMethod: String(row.paymentMethod || ''),
            receiptNo: String(row.receiptNo || ''),
            roomType: String(row.roomType || 'لا يحتاج غرفة'),
            roomNumber: String(row.roomNumber || ''),
            roommate1: String(row.roommate1 || ''),
            roommate2: String(row.roommate2 || ''),
            accommodationNotes: String(row.accommodationNotes || ''),
            checkInDate: String(row.checkInDate || ''),
            checkOutDate: String(row.checkOutDate || ''),
            registrationStatus: String(row.registrationStatus || 'معلق'),
            attendanceStatus: String(row.attendanceStatus || ''),
            certificateStatus: String(row.certificateStatus || 'لم تصدر'),
            notes: String(row.notes || ''),
            registrationDate: String(row.registrationDate || new Date().toISOString().split('T')[0]),
            registeredBy: String(row.registeredBy || ''),
          },
        });
        results.imported++;
      } catch (err) {
        results.skipped++;
        results.errors.push(
          `خطأ في استيراد "${row.fullName || 'مجهول'}": ${err instanceof Error ? err.message : 'خطأ غير معروف'}`
        );
      }
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error('Error importing participants:', error);
    return NextResponse.json(
      { error: 'فشل في استيراد البيانات' },
      { status: 500 }
    );
  }
}
