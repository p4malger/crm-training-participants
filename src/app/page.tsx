'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  BedDouble,
  CreditCard,
  Plus,
  Search,
  Edit3,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  UserCheck,
  Clock,
  XCircle,
  AlertCircle,
  Building2,
  Hotel,
  UsersRound,
  FileText,
  Loader2,
  Globe,
  Download,
  Upload,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpCircle,
  ArrowDownCircle,
  FolderPlus,
  Settings2,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

// Types
type Lang = 'ar' | 'fr';

interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  trainer: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  _count?: { participants: number; transactions: number };
}

interface Participant {
  id: string;
  projectId: string;
  registrationNo: number;
  fullName: string;
  phone: string;
  email: string;
  jobTitle: string;
  organization: string;
  city: string;
  paymentStatus: string;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  lastPaymentDate: string;
  paymentMethod: string;
  receiptNo: string;
  roomType: string;
  roomNumber: string;
  roommate1: string;
  roommate2: string;
  accommodationNotes: string;
  checkInDate: string;
  checkOutDate: string;
  registrationStatus: string;
  attendanceStatus: string;
  certificateStatus: string;
  notes: string;
  registrationDate: string;
  registeredBy: string;
  createdAt: string;
  updatedAt: string;
}

interface Transaction {
  id: string;
  projectId: string;
  type: string;
  category: string;
  description: string;
  amount: number;
  date: string;
  receiptNo: string;
  paymentMethod: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

interface DashboardData {
  totalParticipants: number;
  paymentStatus: {
    paidInFull: number;
    paidDeposit: number;
    notPaid: number;
    pending: number;
  };
  rooms: {
    single: number;
    double: number;
    triple: number;
    noRoom: number;
    singleRoomCount: number;
    doubleRoomCount: number;
    tripleRoomCount: number;
    totalRooms: number;
  };
  financial: {
    totalAmount: number;
    totalPaid: number;
    totalRemaining: number;
    collectionRate: number;
  };
  registration: {
    confirmed: number;
    suspended: number;
    cancelled: number;
  };
  certificates: {
    issued: number;
    notIssued: number;
    excluded: number;
  };
  transactions: {
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
    registrationIncome: number;
  };
}

const translations: Record<Lang, Record<string, string>> = {
  ar: {
    appTitle: 'نظام إدارة المشتركين',
    appSubtitle: 'إدارة دورات تدريبية',
    projectSelect: 'اختر مشروعاً',
    noProjectSelected: 'اختر مشروعاً للبدء',
    noProjectSelectedHint: 'اختر مشروعاً من القائمة أعلاه أو أنشئ مشروعاً جديداً',
    createProject: 'إنشاء مشروع',
    editProject: 'تعديل المشروع',
    deleteProject: 'حذف المشروع',
    confirmDeleteProject: 'هل أنت متأكد من حذف هذا المشروع؟ سيتم حذف جميع المشتركين والمعاملات المرتبطة.',
    projectName: 'اسم الدورة',
    projectDescription: 'وصف الدورة',
    projectStartDate: 'تاريخ البداية',
    projectEndDate: 'تاريخ النهاية',
    projectLocation: 'مكان الإقامة',
    projectTrainer: 'المدرب',
    projectStatus: 'حالة الدورة',
    projectUpcoming: 'قادمة',
    projectOngoing: 'جارية',
    projectCompleted: 'مكتملة',
    projectCancelled: 'ملغاة',
    tabDashboard: 'لوحة التحكم',
    tabParticipants: 'المشتركون',
    tabRooms: 'الغرف',
    tabPayments: 'المدفوعات',
    tabFinance: 'المالية',
    totalParticipants: 'إجمالي المشتركين',
    paidInFull: 'دفعوا كاملاً',
    paidDeposit: 'دفعوا عربون',
    notPaid: 'لم يدفعوا',
    pending: 'في الانتظار',
    paymentDistribution: 'توزيع حالة الدفع',
    roomSummary: 'ملخص الغرف',
    singleRoom: 'غرفة فردية',
    doubleRoom: 'غرفة ثنائية',
    tripleRoom: 'غرفة ثلاثية',
    totalRooms: 'إجمالي الغرف',
    noRoomNeeded: 'لا يحتاجون غرفة',
    financialSummary: 'الملخص المالي',
    totalAmount: 'إجمالي المبالغ',
    collected: 'المحصّل',
    remaining: 'المتبقي',
    collectionRate: 'نسبة التحصيل',
    registrationCertificates: 'حالات التسجيل والشهادات',
    registrationStatus: 'حالة التسجيل',
    certificateStatus: 'حالة الشهادات',
    confirmed: 'مؤكد',
    suspended: 'معلق',
    cancelled: 'ملغي',
    issued: 'صدرت',
    notIssued: 'لم تصدر',
    excluded: 'مستبعد',
    chartPaidFull: 'دفع كاملاً',
    chartPaidDeposit: 'دفع عربون',
    chartNotPaid: 'لم يدفع',
    chartPending: 'في الانتظار',
    searchPlaceholder: 'بحث بالاسم، الهاتف، البريد، المؤسسة...',
    paymentStatus: 'حالة الدفع',
    roomType: 'نوع الغرفة',
    registrationStatusLabel: 'حالة التسجيل',
    all: 'الكل',
    addParticipant: 'إضافة مشترك',
    refresh: 'تحديث',
    name: 'الاسم',
    phone: 'الهاتف',
    organization: 'المؤسسة',
    actions: 'إجراءات',
    noParticipants: 'لا يوجد مشتركون',
    noParticipantsHint: 'اضغط على "إضافة مشترك" لإضافة مشترك جديد',
    showing: 'عرض',
    of: 'من',
    edit: 'تعديل',
    delete: 'حذف',
    basicInfo: 'البيانات الأساسية',
    fullName: 'الاسم الكامل',
    email: 'البريد الإلكتروني',
    jobTitle: 'المسمى الوظيفي',
    city: 'المدينة',
    paymentInfo: 'بيانات الدفع',
    totalAmountLabel: 'المبلغ الإجمالي',
    paidAmountLabel: 'المبلغ المدفوع',
    remainingAmountLabel: 'المبلغ المتبقي',
    lastPaymentDate: 'تاريخ آخر دفعة',
    paymentMethod: 'طريقة الدفع',
    receiptNo: 'رقم الإيصال',
    accommodationInfo: 'بيانات السكن',
    roomNumber: 'رقم الغرفة',
    roommate1: 'رفيق الغرفة 1',
    roommate2: 'رفيق الغرفة 2',
    accommodationNotes: 'ملاحظات السكن',
    checkInDate: 'تاريخ الوصول',
    checkOutDate: 'تاريخ المغادرة',
    adminInfo: 'بيانات إدارية',
    attendanceStatus: 'حالة الحضور',
    notes: 'ملاحظات',
    registrationDate: 'تاريخ التسجيل',
    registeredBy: 'مسجل بواسطة',
    save: 'حفظ',
    cancel: 'إلغاء',
    addNewParticipant: 'إضافة مشترك جديد',
    editParticipant: 'تعديل بيانات المشترك',
    confirmDelete: 'تأكيد الحذف',
    confirmDeleteMsg: 'هل أنت متأكد من حذف هذا المشترك؟ لا يمكن التراجع عن هذا الإجراء.',
    paidFullValue: 'تم الدفع كاملاً',
    paidDepositValue: 'دفع جزئي (عربون)',
    notPaidValue: 'لم يدفع',
    pendingValue: 'في الانتظار',
    noRoomValue: 'لا يحتاج غرفة',
    singleRoomValue: 'غرفة فردية',
    doubleRoomValue: 'غرفة ثنائية',
    tripleRoomValue: 'غرفة ثلاثية',
    confirmedValue: 'مؤكد',
    suspendedValue: 'معلق',
    cancelledValue: 'ملغي',
    present: 'حاضر',
    absent: 'غائب',
    late: 'تأخر',
    withdrew: 'انسحب',
    issuedValue: 'صدرت',
    notIssuedValue: 'لم تصدر',
    excludedValue: 'مستبعد',
    bankTransfer: 'تحويل بنكي',
    ccp: 'بريد الجزائر (CCP)',
    baridimob: 'بريدي موب (BaridiMob)',
    visa: 'فيزا',
    cash: 'نقدي',
    other: 'أخرى',
    singleRooms: 'الغرف الفردية',
    doubleRooms: 'الغرف الثنائية',
    tripleRooms: 'الغرف الثلاثية',
    roomDistribution: 'توزيع الغرف حسب الرقم',
    room: 'غرفة',
    withoutRoomNumber: 'بدون رقم غرفة',
    assignRoom: 'تعيين غرفة',
    noRoomData: 'لا يوجد بيانات غرف',
    noRoomDataHint: 'سيتم عرض الغرف عند إضافة مشتركين يحتاجون سكن',
    payments: 'المدفوعات',
    currency: 'د.ج',
    error: 'خطأ',
    fetchError: 'فشل في جلب البيانات',
    nameRequired: 'الاسم مطلوب',
    updated: 'تم التحديث',
    updateSuccess: 'تم تحديث بيانات المشترك بنجاح',
    added: 'تمت الإضافة',
    addSuccess: 'تم إضافة المشترك بنجاح',
    saveError: 'فشل في حفظ البيانات',
    deleted: 'تم الحذف',
    deleteSuccess: 'تم حذف المشترك بنجاح',
    deleteError: 'فشل في حذف المشترك',
    export: 'تصدير',
    exportExcel: 'تصدير Excel',
    exportCSV: 'تصدير CSV',
    import: 'استيراد',
    importTitle: 'استيراد المشتركين',
    importHint: 'اختر ملف Excel أو CSV لاستيراد بيانات المشتركين',
    importMode: 'طريقة الاستيراد',
    appendMode: 'إضافة إلى الموجودين',
    replaceMode: 'استبدال الكل',
    appendModeDesc: 'إضافة المشتركين الجدد مع الاحتفاظ بالبيانات الحالية',
    replaceModeDesc: 'حذف جميع البيانات الحالية واستبدالها بالبيانات المستوردة',
    selectFile: 'اختر ملف',
    dragDropFile: 'اسحب الملف هنا أو اضغط للاختيار',
    supportedFormats: 'الصيغ المدعومة: xlsx, xls, csv',
    importing: 'جارٍ الاستيراد...',
    importSuccess: 'تم الاستيراد بنجاح',
    importResults: 'نتائج الاستيراد',
    totalRows: 'إجمالي الصفوف',
    importedRows: 'تم استيرادها',
    skippedRows: 'تم تخطيها',
    importError: 'فشل في الاستيراد',
    fileTooLarge: 'حجم الملف كبير جداً (الحد الأقصى 5 ميجابايت)',
    noFileSelected: 'لم يتم اختيار ملف',
    footer: 'نظام إدارة المشتركين',
    // Finance tab
    totalIncome: 'إجمالي المداخيل',
    totalExpenses: 'إجمالي المصاريف',
    netProfit: 'صافي الربح',
    loss: 'خسارة',
    registrationIncome: 'مداخيل التسجيلات',
    addIncome: 'إضافة مدخول',
    addExpense: 'إضافة مصروف',
    transactionType: 'نوع المعاملة',
    income: 'مدخول',
    expense: 'مصروف',
    transactionCategory: 'الفئة',
    transactionDescription: 'الوصف',
    transactionAmount: 'المبلغ',
    transactionDate: 'التاريخ',
    transactionReceiptNo: 'رقم الإيصال',
    transactionPaymentMethod: 'طريقة الدفع',
    transactionNotes: 'ملاحظات',
    addTransaction: 'إضافة معاملة',
    editTransaction: 'تعديل المعاملة',
    deleteTransaction: 'حذف المعاملة',
    confirmDeleteTransaction: 'هل أنت متأكد من حذف هذه المعاملة؟',
    noTransactions: 'لا توجد معاملات',
    incomeSection: 'المداخيل',
    expenseSection: 'المصاريف',
    descriptionRequired: 'الوصف مطلوب',
    amountRequired: 'المبلغ مطلوب',
    transactionAdded: 'تمت إضافة المعاملة',
    transactionUpdated: 'تم تحديث المعاملة',
    transactionDeleted: 'تم حذف المعاملة',
    transactionDeleteError: 'فشل في حذف المعاملة',
    transactionSaveError: 'فشل في حفظ المعاملة',
    // Income categories
    catRegistration: 'رسوم التسجيل',
    catSponsorship: 'رعايات',
    catFunding: 'تمويل',
    catOtherIncome: 'أخرى',
    // Expense categories
    catVenueRental: 'إيجار القاعة',
    catTrainerFees: 'أتعاب المدرب',
    catAccommodation: 'الإقامة والفندق',
    catCatering: 'الإطعام',
    catMaterials: 'المواد واللوازم',
    catTransportation: 'النقل',
    catPrinting: 'طباعة ومستلزمات',
    catCertificates: 'شهادات',
    catOtherExpense: 'أخرى',
  },
  fr: {
    appTitle: 'Gestion des Participants',
    appSubtitle: 'Gestion de formations',
    projectSelect: 'Choisir un projet',
    noProjectSelected: 'Sélectionnez un projet pour commencer',
    noProjectSelectedHint: 'Choisissez un projet dans la liste ci-dessus ou créez un nouveau projet',
    createProject: 'Créer un projet',
    editProject: 'Modifier le projet',
    deleteProject: 'Supprimer le projet',
    confirmDeleteProject: 'Êtes-vous sûr de vouloir supprimer ce projet ? Tous les participants et transactions associés seront supprimés.',
    projectName: 'Nom du cours',
    projectDescription: 'Description du cours',
    projectStartDate: 'Date de début',
    projectEndDate: 'Date de fin',
    projectLocation: 'Lieu',
    projectTrainer: 'Formateur',
    projectStatus: 'État du cours',
    projectUpcoming: 'À venir',
    projectOngoing: 'En cours',
    projectCompleted: 'Terminé',
    projectCancelled: 'Annulé',
    tabDashboard: 'Tableau de bord',
    tabParticipants: 'Participants',
    tabRooms: 'Chambres',
    tabPayments: 'Paiements',
    tabFinance: 'Finances',
    totalParticipants: 'Total participants',
    paidInFull: 'Payé en total',
    paidDeposit: 'Acompte payé',
    notPaid: 'Non payé',
    pending: 'En attente',
    paymentDistribution: 'Répartition des paiements',
    roomSummary: 'Résumé des chambres',
    singleRoom: 'Chambre simple',
    doubleRoom: 'Chambre double',
    tripleRoom: 'Chambre triple',
    totalRooms: 'Total chambres',
    noRoomNeeded: 'Sans chambre',
    financialSummary: 'Résumé financier',
    totalAmount: 'Montant total',
    collected: 'Encaissé',
    remaining: 'Restant',
    collectionRate: 'Taux de recouvrement',
    registrationCertificates: 'Inscriptions et certificats',
    registrationStatus: "État d'inscription",
    certificateStatus: 'État du certificat',
    confirmed: 'Confirmé',
    suspended: 'En attente',
    cancelled: 'Annulé',
    issued: 'Délivré',
    notIssued: 'Non délivré',
    excluded: 'Exclu',
    chartPaidFull: 'Payé en total',
    chartPaidDeposit: 'Acompte',
    chartNotPaid: 'Non payé',
    chartPending: 'En attente',
    searchPlaceholder: 'Recherche par nom, tél., email, organisme...',
    paymentStatus: 'État du paiement',
    roomType: 'Type de chambre',
    registrationStatusLabel: "État d'inscription",
    all: 'Tous',
    addParticipant: 'Ajouter un participant',
    refresh: 'Actualiser',
    name: 'Nom',
    phone: 'Téléphone',
    organization: 'Organisme',
    actions: 'Actions',
    noParticipants: 'Aucun participant',
    noParticipantsHint: 'Cliquez sur "Ajouter un participant" pour en ajouter un',
    showing: 'Affichage',
    of: 'de',
    edit: 'Modifier',
    delete: 'Supprimer',
    basicInfo: 'Informations de base',
    fullName: 'Nom complet',
    email: 'Email',
    jobTitle: 'Poste',
    city: 'Ville',
    paymentInfo: 'Informations de paiement',
    totalAmountLabel: 'Montant total',
    paidAmountLabel: 'Montant payé',
    remainingAmountLabel: 'Montant restant',
    lastPaymentDate: 'Date du dernier paiement',
    paymentMethod: 'Mode de paiement',
    receiptNo: 'N° de reçu',
    accommodationInfo: "Informations d'hébergement",
    roomNumber: 'N° de chambre',
    roommate1: 'Colocataire 1',
    roommate2: 'Colocataire 2',
    accommodationNotes: "Notes d'hébergement",
    checkInDate: "Date d'arrivée",
    checkOutDate: 'Date de départ',
    adminInfo: 'Informations administratives',
    attendanceStatus: 'État de présence',
    notes: 'Remarques',
    registrationDate: "Date d'inscription",
    registeredBy: 'Enregistré par',
    save: 'Enregistrer',
    cancel: 'Annuler',
    addNewParticipant: 'Ajouter un nouveau participant',
    editParticipant: 'Modifier les informations du participant',
    confirmDelete: 'Confirmer la suppression',
    confirmDeleteMsg: 'Êtes-vous sûr de vouloir supprimer ce participant ? Cette action est irréversible.',
    paidFullValue: 'Payé en total',
    paidDepositValue: 'Acompte payé',
    notPaidValue: 'Non payé',
    pendingValue: 'En attente',
    noRoomValue: 'Sans chambre',
    singleRoomValue: 'Chambre simple',
    doubleRoomValue: 'Chambre double',
    tripleRoomValue: 'Chambre triple',
    confirmedValue: 'Confirmé',
    suspendedValue: 'En attente',
    cancelledValue: 'Annulé',
    present: 'Présent',
    absent: 'Absent',
    late: 'En retard',
    withdrew: 'Retiré',
    issuedValue: 'Délivré',
    notIssuedValue: 'Non délivré',
    excludedValue: 'Exclu',
    bankTransfer: 'Virement bancaire',
    ccp: 'CCP (Algérie Poste)',
    baridimob: 'BaridiMob',
    visa: 'Visa',
    cash: 'Espèces',
    other: 'Autre',
    singleRooms: 'Chambres simples',
    doubleRooms: 'Chambres doubles',
    tripleRooms: 'Chambres triples',
    roomDistribution: 'Répartition par numéro de chambre',
    room: 'Chambre',
    withoutRoomNumber: 'Sans numéro de chambre',
    assignRoom: 'Attribuer chambre',
    noRoomData: 'Aucune donnée de chambre',
    noRoomDataHint: "Les chambres s'afficheront lors de l'ajout de participants nécessitant un hébergement",
    payments: 'Paiements',
    currency: 'DA',
    error: 'Erreur',
    fetchError: 'Échec du chargement des données',
    nameRequired: 'Le nom est requis',
    updated: 'Mis à jour',
    updateSuccess: 'Les informations du participant ont été mises à jour',
    added: 'Ajouté',
    addSuccess: 'Le participant a été ajouté avec succès',
    saveError: "Échec de l'enregistrement",
    deleted: 'Supprimé',
    deleteSuccess: 'Le participant a été supprimé',
    deleteError: 'Échec de la suppression',
    export: 'Exporter',
    exportExcel: 'Exporter Excel',
    exportCSV: 'Exporter CSV',
    import: 'Importer',
    importTitle: 'Importer des participants',
    importHint: 'Choisissez un fichier Excel ou CSV pour importer les données des participants',
    importMode: "Mode d'importation",
    appendMode: 'Ajouter aux existants',
    replaceMode: 'Remplacer tout',
    appendModeDesc: 'Ajouter les nouveaux participants en conservant les données actuelles',
    replaceModeDesc: 'Supprimer toutes les données actuelles et les remplacer par les données importées',
    selectFile: 'Choisir un fichier',
    dragDropFile: 'Glissez le fichier ici ou cliquez pour choisir',
    supportedFormats: 'Formats supportés : xlsx, xls, csv',
    importing: 'Importation en cours...',
    importSuccess: 'Importation réussie',
    importResults: "Résultats de l'importation",
    totalRows: 'Total lignes',
    importedRows: 'Importées',
    skippedRows: 'Ignorées',
    importError: "Échec de l'importation",
    fileTooLarge: 'Fichier trop volumineux (max 5 Mo)',
    noFileSelected: 'Aucun fichier sélectionné',
    footer: 'Système de gestion des participants',
    // Finance tab
    totalIncome: 'Total des revenus',
    totalExpenses: 'Total des dépenses',
    netProfit: 'Bénéfice net',
    loss: 'Perte',
    registrationIncome: 'Revenus des inscriptions',
    addIncome: 'Ajouter un revenu',
    addExpense: 'Ajouter une dépense',
    transactionType: 'Type de transaction',
    income: 'Revenu',
    expense: 'Dépense',
    transactionCategory: 'Catégorie',
    transactionDescription: 'Description',
    transactionAmount: 'Montant',
    transactionDate: 'Date',
    transactionReceiptNo: 'N° de reçu',
    transactionPaymentMethod: 'Mode de paiement',
    transactionNotes: 'Remarques',
    addTransaction: 'Ajouter une transaction',
    editTransaction: 'Modifier la transaction',
    deleteTransaction: 'Supprimer la transaction',
    confirmDeleteTransaction: 'Êtes-vous sûr de vouloir supprimer cette transaction ?',
    noTransactions: 'Aucune transaction',
    incomeSection: 'Revenus',
    expenseSection: 'Dépenses',
    descriptionRequired: 'La description est requise',
    amountRequired: 'Le montant est requis',
    transactionAdded: 'Transaction ajoutée',
    transactionUpdated: 'Transaction mise à jour',
    transactionDeleted: 'Transaction supprimée',
    transactionDeleteError: 'Échec de la suppression de la transaction',
    transactionSaveError: "Échec de l'enregistrement de la transaction",
    // Income categories
    catRegistration: "Frais d'inscription",
    catSponsorship: 'Sponsorings',
    catFunding: 'Financement',
    catOtherIncome: 'Autre',
    // Expense categories
    catVenueRental: 'Location de salle',
    catTrainerFees: 'Honoraires du formateur',
    catAccommodation: 'Hébergement/Hôtel',
    catCatering: 'Restauration',
    catMaterials: 'Matériaux et fournitures',
    catTransportation: 'Transport',
    catPrinting: 'Impression et fournitures',
    catCertificates: 'Certificats',
    catOtherExpense: 'Autre',
  },
};

const emptyParticipantForm = {
  fullName: '',
  phone: '',
  email: '',
  jobTitle: '',
  organization: '',
  city: '',
  paymentStatus: 'في الانتظار',
  totalAmount: 0,
  paidAmount: 0,
  remainingAmount: 0,
  lastPaymentDate: '',
  paymentMethod: '',
  receiptNo: '',
  roomType: 'لا يحتاج غرفة',
  roomNumber: '',
  roommate1: '',
  roommate2: '',
  accommodationNotes: '',
  checkInDate: '',
  checkOutDate: '',
  registrationStatus: 'معلق',
  attendanceStatus: '',
  certificateStatus: 'لم تصدر',
  notes: '',
  registrationDate: new Date().toISOString().split('T')[0],
  registeredBy: '',
};

const emptyProjectForm = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  location: '',
  trainer: '',
  status: 'قادمة',
};

const emptyTransactionForm = {
  type: 'مدخول' as string,
  category: '',
  description: '',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  receiptNo: '',
  paymentMethod: '',
  notes: '',
};

const INCOME_CATEGORIES_AR = ['رسوم التسجيل', 'رعايات', 'تمويل', 'أخرى'];
const EXPENSE_CATEGORIES_AR = ['إيجار القاعة', 'أتعاب المدرب', 'الإقامة والفندق', 'الإطعام', 'المواد واللوازم', 'النقل', 'طباعة ومستلزمات', 'شهادات', 'أخرى'];

function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}

function formatCurrency(n: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

// Helper display functions
function paymentStatusDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'تم الدفع كاملاً': { ar: 'تم الدفع كاملاً', fr: 'Payé en total' },
    'دفع جزئي (عربون)': { ar: 'دفع جزئي (عربون)', fr: 'Acompte payé' },
    'لم يدفع': { ar: 'لم يدفع', fr: 'Non payé' },
    'في الانتظار': { ar: 'في الانتظار', fr: 'En attente' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

function PaymentStatusBadge({ status, lang }: { status: string; lang: Lang }) {
  const config: Record<string, { className: string; icon: React.ReactNode }> = {
    'تم الدفع كاملاً': { className: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: <UserCheck className="size-3" /> },
    'دفع جزئي (عربون)': { className: 'bg-amber-100 text-amber-800 border-amber-200', icon: <Clock className="size-3" /> },
    'لم يدفع': { className: 'bg-red-100 text-red-800 border-red-200', icon: <XCircle className="size-3" /> },
    'في الانتظار': { className: 'bg-sky-100 text-sky-800 border-sky-200', icon: <AlertCircle className="size-3" /> },
  };
  const c = config[status] || { className: 'bg-gray-100 text-gray-800 border-gray-200', icon: null };
  return (
    <Badge variant="outline" className={`gap-1 ${c.className}`}>
      {c.icon}
      {paymentStatusDisplay(status, lang)}
    </Badge>
  );
}

function RegistrationStatusBadge({ status, lang }: { status: string; lang: Lang }) {
  const displayText: Record<string, Record<Lang, string>> = {
    'مؤكد': { ar: 'مؤكد', fr: 'Confirmé' },
    'معلق': { ar: 'معلق', fr: 'En attente' },
    'ملغي': { ar: 'ملغي', fr: 'Annulé' },
  };
  const config: Record<string, string> = {
    'مؤكد': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'معلق': 'bg-amber-100 text-amber-800 border-amber-200',
    'ملغي': 'bg-red-100 text-red-800 border-red-200',
  };
  const display = displayText[status]?.[lang] || status;
  return (
    <Badge variant="outline" className={config[status] || 'bg-gray-100 text-gray-800 border-gray-200'}>
      {display}
    </Badge>
  );
}

function ProjectStatusBadge({ status, lang }: { status: string; lang: Lang }) {
  const displayText: Record<string, Record<Lang, string>> = {
    'قادمة': { ar: 'قادمة', fr: 'À venir' },
    'جارية': { ar: 'جارية', fr: 'En cours' },
    'مكتملة': { ar: 'مكتملة', fr: 'Terminé' },
    'ملغاة': { ar: 'ملغاة', fr: 'Annulé' },
  };
  const config: Record<string, string> = {
    'قادمة': 'bg-sky-100 text-sky-800 border-sky-200',
    'جارية': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'مكتملة': 'bg-gray-100 text-gray-800 border-gray-200',
    'ملغاة': 'bg-red-100 text-red-800 border-red-200',
  };
  const display = displayText[status]?.[lang] || status;
  return (
    <Badge variant="outline" className={config[status] || 'bg-gray-100 text-gray-800 border-gray-200'}>
      {display}
    </Badge>
  );
}

function roomTypeDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'لا يحتاج غرفة': { ar: 'لا يحتاج غرفة', fr: 'Sans chambre' },
    'غرفة فردية': { ar: 'غرفة فردية', fr: 'Chambre simple' },
    'غرفة ثنائية': { ar: 'غرفة ثنائية', fr: 'Chambre double' },
    'غرفة ثلاثية': { ar: 'غرفة ثلاثية', fr: 'Chambre triple' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

function paymentMethodDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'تحويل بنكي': { ar: 'تحويل بنكي', fr: 'Virement bancaire' },
    'بريد الجزائر (CCP)': { ar: 'بريد الجزائر (CCP)', fr: 'CCP (Algérie Poste)' },
    'بريدي موب (BaridiMob)': { ar: 'بريدي موب (BaridiMob)', fr: 'BaridiMob' },
    'فيزا': { ar: 'فيزا', fr: 'Visa' },
    'نقدي': { ar: 'نقدي', fr: 'Espèces' },
    'أخرى': { ar: 'أخرى', fr: 'Autre' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

function attendanceStatusDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'حاضر': { ar: 'حاضر', fr: 'Présent' },
    'غائب': { ar: 'غائب', fr: 'Absent' },
    'تأخر': { ar: 'تأخر', fr: 'En retard' },
    'انسحب': { ar: 'انسحب', fr: 'Retiré' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

function certificateStatusDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'صدرت': { ar: 'صدرت', fr: 'Délivré' },
    'لم تصدر': { ar: 'لم تصدر', fr: 'Non délivré' },
    'مستبعد': { ar: 'مستبعد', fr: 'Exclu' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

function categoryDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'رسوم التسجيل': { ar: 'رسوم التسجيل', fr: "Frais d'inscription" },
    'رعايات': { ar: 'رعايات', fr: 'Sponsorings' },
    'تمويل': { ar: 'تمويل', fr: 'Financement' },
    'إيجار القاعة': { ar: 'إيجار القاعة', fr: 'Location de salle' },
    'أتعاب المدرب': { ar: 'أتعاب المدرب', fr: 'Honoraires du formateur' },
    'الإقامة والفندق': { ar: 'الإقامة والفندق', fr: 'Hébergement/Hôtel' },
    'الإطعام': { ar: 'الإطعام', fr: 'Restauration' },
    'المواد واللوازم': { ar: 'المواد واللوازم', fr: 'Matériaux et fournitures' },
    'النقل': { ar: 'النقل', fr: 'Transport' },
    'طباعة ومستلزمات': { ar: 'طباعة ومستلزمات', fr: 'Impression et fournitures' },
    'شهادات': { ar: 'شهادات', fr: 'Certificats' },
    'أخرى': { ar: 'أخرى', fr: 'Autre' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

function transactionTypeDisplay(storedValue: string, lang: Lang): string {
  const map: Record<string, Record<Lang, string>> = {
    'مدخول': { ar: 'مدخول', fr: 'Revenu' },
    'مصروف': { ar: 'مصروف', fr: 'Dépense' },
  };
  return map[storedValue]?.[lang] || storedValue;
}

export default function Home() {
  const { toast } = useToast();
  const [lang, setLang] = useState<Lang>('ar');
  const t = (key: string) => translations[lang][key] || key;
  const [activeTab, setActiveTab] = useState('dashboard');

  // Project state
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [deleteProjectDialogOpen, setDeleteProjectDialogOpen] = useState(false);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);

  // Participant state
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [filterRegistration, setFilterRegistration] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyParticipantForm);
  const [saving, setSaving] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState<{ total: number; imported: number; skipped: number; errors: string[] } | null>(null);
  const [importError, setImportError] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // Transaction state
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionDialogOpen, setTransactionDialogOpen] = useState(false);
  const [transactionForm, setTransactionForm] = useState(emptyTransactionForm);
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);
  const [deleteTransactionDialogOpen, setDeleteTransactionDialogOpen] = useState(false);
  const [deletingTransactionId, setDeletingTransactionId] = useState<string | null>(null);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch {
      // silently fail
    }
  }, []);

  // Fetch participants for selected project
  const fetchParticipants = useCallback(async () => {
    if (!selectedProjectId) { setParticipants([]); return; }
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('projectId', selectedProjectId);
      if (search) params.set('search', search);
      if (filterPayment) params.set('paymentStatus', filterPayment);
      if (filterRoom) params.set('roomType', filterRoom);
      if (filterRegistration) params.set('registrationStatus', filterRegistration);
      const res = await fetch(`/api/participants?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setParticipants(data);
      }
    } catch {
      toast({ title: t('error'), description: t('fetchError'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId, search, filterPayment, filterRoom, filterRegistration]);

  // Fetch dashboard for selected project
  const fetchDashboard = useCallback(async () => {
    if (!selectedProjectId) { setDashboard(null); return; }
    try {
      const res = await fetch(`/api/dashboard?projectId=${selectedProjectId}`);
      if (res.ok) {
        const data = await res.json();
        setDashboard(data);
      }
    } catch {
      // silently fail
    }
  }, [selectedProjectId]);

  // Fetch transactions for selected project
  const fetchTransactions = useCallback(async () => {
    if (!selectedProjectId) { setTransactions([]); return; }
    try {
      const res = await fetch(`/api/transactions?projectId=${selectedProjectId}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch {
      // silently fail
    }
  }, [selectedProjectId]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    fetchDashboard();
    fetchParticipants();
    fetchTransactions();
  }, [fetchDashboard, fetchParticipants, fetchTransactions]);

  // Refresh dashboard after participant changes
  useEffect(() => {
    if (selectedProjectId) {
      fetchDashboard();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [participants.length, selectedProjectId]);

  // Reset filters when project changes
  useEffect(() => {
    setSearch('');
    setFilterPayment('');
    setFilterRoom('');
    setFilterRegistration('');
    setPage(1);
    setActiveTab('dashboard');
  }, [selectedProjectId]);

  // ============ PROJECT HANDLERS ============
  const handleProjectSave = async () => {
    if (!projectForm.name.trim()) {
      toast({ title: t('error'), description: t('nameRequired'), variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      if (editingProjectId) {
        const res = await fetch(`/api/projects/${editingProjectId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(projectForm),
        });
        if (!res.ok) throw new Error();
        toast({ title: t('updated'), description: t('updateSuccess') });
      } else {
        const res = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(projectForm),
        });
        if (!res.ok) throw new Error();
        const newProject = await res.json();
        setSelectedProjectId(newProject.id);
        toast({ title: t('added'), description: t('addSuccess') });
      }
      setProjectDialogOpen(false);
      setEditingProjectId(null);
      setProjectForm(emptyProjectForm);
      fetchProjects();
    } catch {
      toast({ title: t('error'), description: t('saveError'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleProjectDelete = async () => {
    if (!deletingProjectId) return;
    try {
      const res = await fetch(`/api/projects/${deletingProjectId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast({ title: t('deleted'), description: t('deleteSuccess') });
      if (selectedProjectId === deletingProjectId) {
        setSelectedProjectId('');
      }
      fetchProjects();
    } catch {
      toast({ title: t('error'), description: t('deleteError'), variant: 'destructive' });
    } finally {
      setDeleteProjectDialogOpen(false);
      setDeletingProjectId(null);
    }
  };

  const openEditProject = (p: Project) => {
    setEditingProjectId(p.id);
    setProjectForm({
      name: p.name,
      description: p.description,
      startDate: p.startDate,
      endDate: p.endDate,
      location: p.location,
      trainer: p.trainer,
      status: p.status,
    });
    setProjectDialogOpen(true);
  };

  const openAddProject = () => {
    setEditingProjectId(null);
    setProjectForm(emptyProjectForm);
    setProjectDialogOpen(true);
  };

  // ============ PARTICIPANT HANDLERS ============
  const handleSave = async () => {
    if (!form.fullName.trim()) {
      toast({ title: t('error'), description: t('nameRequired'), variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const body = { ...form, projectId: selectedProjectId, remainingAmount: form.totalAmount - form.paidAmount };
      if (editingId) {
        const res = await fetch(`/api/participants/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        toast({ title: t('updated'), description: t('updateSuccess') });
      } else {
        const res = await fetch('/api/participants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error();
        toast({ title: t('added'), description: t('addSuccess') });
      }
      setDialogOpen(false);
      setEditingId(null);
      setForm(emptyParticipantForm);
      fetchParticipants();
    } catch {
      toast({ title: t('error'), description: t('saveError'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    try {
      const res = await fetch(`/api/participants/${deletingId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast({ title: t('deleted'), description: t('deleteSuccess') });
      fetchParticipants();
    } catch {
      toast({ title: t('error'), description: t('deleteError'), variant: 'destructive' });
    } finally {
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const openEdit = (p: Participant) => {
    setEditingId(p.id);
    setForm({
      fullName: p.fullName,
      phone: p.phone,
      email: p.email,
      jobTitle: p.jobTitle,
      organization: p.organization,
      city: p.city,
      paymentStatus: p.paymentStatus,
      totalAmount: p.totalAmount,
      paidAmount: p.paidAmount,
      remainingAmount: p.remainingAmount,
      lastPaymentDate: p.lastPaymentDate,
      paymentMethod: p.paymentMethod,
      receiptNo: p.receiptNo,
      roomType: p.roomType,
      roomNumber: p.roomNumber,
      roommate1: p.roommate1,
      roommate2: p.roommate2,
      accommodationNotes: p.accommodationNotes,
      checkInDate: p.checkInDate,
      checkOutDate: p.checkOutDate,
      registrationStatus: p.registrationStatus,
      attendanceStatus: p.attendanceStatus,
      certificateStatus: p.certificateStatus,
      notes: p.notes,
      registrationDate: p.registrationDate,
      registeredBy: p.registeredBy,
    });
    setDialogOpen(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyParticipantForm, registrationDate: new Date().toISOString().split('T')[0] });
    setDialogOpen(true);
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      const res = await fetch(`/api/participants/export?format=${format}&lang=${lang}&projectId=${selectedProjectId}`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `participants_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast({ title: t('error'), description: t('fetchError'), variant: 'destructive' });
    }
  };

  const handleImport = async () => {
    if (!importFile) {
      setImportError(t('noFileSelected'));
      return;
    }
    if (importFile.size > 5 * 1024 * 1024) {
      setImportError(t('fileTooLarge'));
      return;
    }
    setImporting(true);
    setImportError('');
    setImportResults(null);
    try {
      const formData = new FormData();
      formData.append('file', importFile);
      formData.append('mode', importMode);
      formData.append('projectId', selectedProjectId);
      const res = await fetch('/api/participants/import', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setImportError(data.error || t('importError'));
        return;
      }
      setImportResults(data);
      fetchParticipants();
      toast({ title: t('importSuccess'), description: `${data.imported} / ${data.total}` });
    } catch {
      setImportError(t('importError'));
    } finally {
      setImporting(false);
    }
  };

  const openImport = () => {
    setImportFile(null);
    setImportMode('append');
    setImportResults(null);
    setImportError('');
    setImportDialogOpen(true);
  };

  // ============ TRANSACTION HANDLERS ============
  const handleTransactionSave = async () => {
    if (!transactionForm.description.trim()) {
      toast({ title: t('error'), description: t('descriptionRequired'), variant: 'destructive' });
      return;
    }
    if (!transactionForm.amount || transactionForm.amount <= 0) {
      toast({ title: t('error'), description: t('amountRequired'), variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      if (editingTransactionId) {
        const res = await fetch(`/api/transactions/${editingTransactionId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(transactionForm),
        });
        if (!res.ok) throw new Error();
        toast({ title: t('updated'), description: t('transactionUpdated') });
      } else {
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...transactionForm, projectId: selectedProjectId }),
        });
        if (!res.ok) throw new Error();
        toast({ title: t('added'), description: t('transactionAdded') });
      }
      setTransactionDialogOpen(false);
      setEditingTransactionId(null);
      setTransactionForm(emptyTransactionForm);
      fetchTransactions();
      fetchDashboard();
    } catch {
      toast({ title: t('error'), description: t('transactionSaveError'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleTransactionDelete = async () => {
    if (!deletingTransactionId) return;
    try {
      const res = await fetch(`/api/transactions/${deletingTransactionId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast({ title: t('deleted'), description: t('transactionDeleted') });
      fetchTransactions();
      fetchDashboard();
    } catch {
      toast({ title: t('error'), description: t('transactionDeleteError'), variant: 'destructive' });
    } finally {
      setDeleteTransactionDialogOpen(false);
      setDeletingTransactionId(null);
    }
  };

  const openAddTransaction = (type: string) => {
    setEditingTransactionId(null);
    setTransactionForm({ ...emptyTransactionForm, type, date: new Date().toISOString().split('T')[0] });
    setTransactionDialogOpen(true);
  };

  const openEditTransaction = (tr: Transaction) => {
    setEditingTransactionId(tr.id);
    setTransactionForm({
      type: tr.type,
      category: tr.category,
      description: tr.description,
      amount: tr.amount,
      date: tr.date,
      receiptNo: tr.receiptNo,
      paymentMethod: tr.paymentMethod,
      notes: tr.notes,
    });
    setTransactionDialogOpen(true);
  };

  // ============ DERIVED DATA ============
  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const totalPages = Math.max(1, Math.ceil(participants.length / pageSize));
  const paginatedParticipants = participants.slice((page - 1) * pageSize, page * pageSize);

  const roomGroups: Record<string, Participant[]> = {};
  participants.forEach((p) => {
    if (p.roomType === 'لا يحتاج غرفة') return;
    const key = p.roomType;
    if (!roomGroups[key]) roomGroups[key] = [];
    roomGroups[key].push(p);
  });

  const roomsByNumber: Record<string, Participant[]> = {};
  participants.forEach((p) => {
    if (!p.roomNumber) return;
    const key = p.roomNumber;
    if (!roomsByNumber[key]) roomsByNumber[key] = [];
    roomsByNumber[key].push(p);
  });

  const paymentFilter = filterPayment || '';
  const paymentParticipants = paymentFilter
    ? participants.filter((p) => p.paymentStatus === paymentFilter)
    : participants;

  const paymentChartData = dashboard
    ? [
        { label: t('chartPaidFull'), value: dashboard.paymentStatus.paidInFull, color: 'bg-emerald-500' },
        { label: t('chartPaidDeposit'), value: dashboard.paymentStatus.paidDeposit, color: 'bg-amber-500' },
        { label: t('chartNotPaid'), value: dashboard.paymentStatus.notPaid, color: 'bg-red-500' },
        { label: t('chartPending'), value: dashboard.paymentStatus.pending, color: 'bg-sky-500' },
      ]
    : [];

  const incomeTransactions = transactions.filter(tr => tr.type === 'مدخول');
  const expenseTransactions = transactions.filter(tr => tr.type === 'مصروف');

  const updateForm = (field: string, value: string | number) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'totalAmount' || field === 'paidAmount') {
        const total = field === 'totalAmount' ? Number(value) : prev.totalAmount;
        const paid = field === 'paidAmount' ? Number(value) : prev.paidAmount;
        updated.remainingAmount = total - paid;
      }
      return updated;
    });
  };

  // ============ NO PROJECT SELECTED ============
  const NoProjectSelected = () => (
    <div className="flex flex-col items-center justify-center py-20 space-y-4">
      <div className="size-20 rounded-full bg-muted flex items-center justify-center">
        <FolderPlus className="size-10 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold">{t('noProjectSelected')}</h2>
      <p className="text-muted-foreground text-center max-w-md">{t('noProjectSelectedHint')}</p>
      <Button onClick={openAddProject} className="gap-2">
        <Plus className="size-4" />
        {t('createProject')}
      </Button>
    </div>
  );

  // ============ DASHBOARD SECTION ============
  const DashboardSection = () => {
    if (!dashboard) {
      return (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      );
    }
    return (
      <div className="space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="border-r-4 border-r-emerald-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('totalParticipants')}</p>
                  <p className="text-3xl font-bold mt-1">{formatNumber(dashboard.totalParticipants)}</p>
                </div>
                <div className="size-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Users className="size-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-emerald-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('paidInFull')}</p>
                  <p className="text-3xl font-bold mt-1 text-emerald-600">{formatNumber(dashboard.paymentStatus.paidInFull)}</p>
                </div>
                <div className="size-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <UserCheck className="size-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('paidDeposit')}</p>
                  <p className="text-3xl font-bold mt-1 text-amber-600">{formatNumber(dashboard.paymentStatus.paidDeposit)}</p>
                </div>
                <div className="size-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <Clock className="size-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-red-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('notPaid')}</p>
                  <p className="text-3xl font-bold mt-1 text-red-600">{formatNumber(dashboard.paymentStatus.notPaid)}</p>
                </div>
                <div className="size-12 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="size-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-sky-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('pending')}</p>
                  <p className="text-3xl font-bold mt-1 text-sky-600">{formatNumber(dashboard.paymentStatus.pending)}</p>
                </div>
                <div className="size-12 rounded-full bg-sky-100 flex items-center justify-center">
                  <AlertCircle className="size-6 text-sky-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Chart + Room Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="size-5 text-primary" />
                {t('paymentDistribution')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentChartData.map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span>{item.label}</span>
                      <span className="font-semibold">{formatNumber(item.value)}</span>
                    </div>
                    <div className="h-8 bg-muted rounded-md overflow-hidden">
                      <div
                        className={`h-full ${item.color} rounded-md transition-all duration-700`}
                        style={{
                          width: dashboard.totalParticipants > 0
                            ? `${(item.value / dashboard.totalParticipants) * 100}%`
                            : '0%',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <BedDouble className="size-5 text-primary" />
                {t('roomSummary')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Hotel className="size-6 mx-auto text-primary mb-2" />
                  <p className="text-2xl font-bold">{formatNumber(dashboard.rooms.singleRoomCount)}</p>
                  <p className="text-sm text-muted-foreground">{t('singleRoom')}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <Building2 className="size-6 mx-auto text-primary mb-2" />
                  <p className="text-2xl font-bold">{formatNumber(dashboard.rooms.doubleRoomCount)}</p>
                  <p className="text-sm text-muted-foreground">{t('doubleRoom')}</p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <UsersRound className="size-6 mx-auto text-primary mb-2" />
                  <p className="text-2xl font-bold">{formatNumber(dashboard.rooms.tripleRoomCount)}</p>
                  <p className="text-sm text-muted-foreground">{t('tripleRoom')}</p>
                </div>
                <div className="bg-primary/10 rounded-lg p-4 text-center">
                  <BedDouble className="size-6 mx-auto text-primary mb-2" />
                  <p className="text-2xl font-bold">{formatNumber(dashboard.rooms.totalRooms)}</p>
                  <p className="text-sm text-muted-foreground">{t('totalRooms')}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('noRoomNeeded')}</span>
                  <span className="font-semibold">{formatNumber(dashboard.rooms.noRoom)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Financial + Registration */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="size-5 text-primary" />
                {t('financialSummary')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-muted-foreground">{t('totalAmount')}</span>
                  <span className="text-lg font-bold">{formatCurrency(dashboard.financial.totalAmount)} {t('currency')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-muted-foreground">{t('collected')}</span>
                  <span className="text-lg font-bold text-emerald-600">{formatCurrency(dashboard.financial.totalPaid)} {t('currency')}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-muted-foreground">{t('remaining')}</span>
                  <span className="text-lg font-bold text-red-600">{formatCurrency(dashboard.financial.totalRemaining)} {t('currency')}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">{t('collectionRate')}</span>
                  <span className="text-lg font-bold">{formatNumber(dashboard.financial.collectionRate)}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="size-5 text-primary" />
                {t('registrationCertificates')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">{t('registrationStatus')}</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-emerald-600">{t('confirmed')}</span>
                      <span className="font-semibold">{formatNumber(dashboard.registration.confirmed)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-amber-600">{t('suspended')}</span>
                      <span className="font-semibold">{formatNumber(dashboard.registration.suspended)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-600">{t('cancelled')}</span>
                      <span className="font-semibold">{formatNumber(dashboard.registration.cancelled)}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-semibold text-sm">{t('certificateStatus')}</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-emerald-600">{t('issued')}</span>
                      <span className="font-semibold">{formatNumber(dashboard.certificates.issued)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-amber-600">{t('notIssued')}</span>
                      <span className="font-semibold">{formatNumber(dashboard.certificates.notIssued)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-red-600">{t('excluded')}</span>
                      <span className="font-semibold">{formatNumber(dashboard.certificates.excluded)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  // ============ PARTICIPANTS SECTION ============
  const ParticipantsSection = () => (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-9"
          />
        </div>
        <Select value={filterPayment || 'all'} onValueChange={(v) => setFilterPayment(v === 'all' ? '' : v)}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder={t('paymentStatus')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="تم الدفع كاملاً">{t('paidFullValue')}</SelectItem>
            <SelectItem value="دفع جزئي (عربون)">{t('paidDepositValue')}</SelectItem>
            <SelectItem value="لم يدفع">{t('notPaidValue')}</SelectItem>
            <SelectItem value="في الانتظار">{t('pendingValue')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterRoom || 'all'} onValueChange={(v) => setFilterRoom(v === 'all' ? '' : v)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder={t('roomType')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="لا يحتاج غرفة">{t('noRoomValue')}</SelectItem>
            <SelectItem value="غرفة فردية">{t('singleRoomValue')}</SelectItem>
            <SelectItem value="غرفة ثنائية">{t('doubleRoomValue')}</SelectItem>
            <SelectItem value="غرفة ثلاثية">{t('tripleRoomValue')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterRegistration || 'all'} onValueChange={(v) => setFilterRegistration(v === 'all' ? '' : v)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder={t('registrationStatusLabel')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('all')}</SelectItem>
            <SelectItem value="مؤكد">{t('confirmedValue')}</SelectItem>
            <SelectItem value="معلق">{t('suspendedValue')}</SelectItem>
            <SelectItem value="ملغي">{t('cancelledValue')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2">
          <Button onClick={openAdd} className="gap-2">
            <Plus className="size-4" />
            {t('addParticipant')}
          </Button>
          <Button variant="outline" onClick={() => { fetchParticipants(); fetchDashboard(); }} className="gap-2">
            <RefreshCw className="size-4" />
            {t('refresh')}
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleExport('xlsx')} className="gap-1">
            <Download className="size-3.5" />
            {t('exportExcel')}
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleExport('csv')} className="gap-1">
            <FileSpreadsheet className="size-3.5" />
            {t('exportCSV')}
          </Button>
          <Button variant="outline" size="sm" onClick={openImport} className="gap-1">
            <Upload className="size-3.5" />
            {t('import')}
          </Button>
        </div>
      </div>

      {/* Participants Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : participants.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Users className="size-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">{t('noParticipants')}</p>
          <p className="text-sm">{t('noParticipantsHint')}</p>
        </div>
      ) : (
        <>
          <div className="border rounded-lg overflow-hidden">
            <ScrollArea className="max-h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">#</TableHead>
                    <TableHead>{t('name')}</TableHead>
                    <TableHead className="hidden md:table-cell">{t('phone')}</TableHead>
                    <TableHead className="hidden lg:table-cell">{t('organization')}</TableHead>
                    <TableHead>{t('paymentStatus')}</TableHead>
                    <TableHead className="hidden sm:table-cell">{t('totalAmountLabel')}</TableHead>
                    <TableHead className="hidden sm:table-cell">{t('paidAmountLabel')}</TableHead>
                    <TableHead className="w-[100px]">{t('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedParticipants.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono">{p.registrationNo}</TableCell>
                      <TableCell className="font-medium">{p.fullName}</TableCell>
                      <TableCell className="hidden md:table-cell">{p.phone}</TableCell>
                      <TableCell className="hidden lg:table-cell">{p.organization}</TableCell>
                      <TableCell><PaymentStatusBadge status={p.paymentStatus} lang={lang} /></TableCell>
                      <TableCell className="hidden sm:table-cell">{formatCurrency(p.totalAmount)} {t('currency')}</TableCell>
                      <TableCell className="hidden sm:table-cell">{formatCurrency(p.paidAmount)} {t('currency')}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(p)} className="size-8">
                            <Edit3 className="size-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => { setDeletingId(p.id); setDeleteDialogOpen(true); }} className="size-8 text-red-500">
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {t('showing')} {((page - 1) * pageSize) + 1}-{Math.min(page * pageSize, participants.length)} {t('of')} {participants.length}
            </p>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                <ChevronRight className="size-4" />
              </Button>
              <Button variant="outline" size="icon" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                <ChevronLeft className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );

  // ============ ROOMS SECTION ============
  const RoomsSection = () => {
    if (Object.keys(roomGroups).length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <BedDouble className="size-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">{t('noRoomData')}</p>
          <p className="text-sm">{t('noRoomDataHint')}</p>
        </div>
      );
    }

    const roomTypeLabels: Record<string, { title: string; icon: React.ReactNode; color: string }> = {
      'غرفة فردية': { title: t('singleRooms'), icon: <Hotel className="size-5" />, color: 'text-emerald-600' },
      'غرفة ثنائية': { title: t('doubleRooms'), icon: <Building2 className="size-5" />, color: 'text-amber-600' },
      'غرفة ثلاثية': { title: t('tripleRooms'), icon: <UsersRound className="size-5" />, color: 'text-sky-600' },
    };

    return (
      <div className="space-y-6">
        {Object.entries(roomGroups).map(([roomType, roomParticipants]) => {
          const config = roomTypeLabels[roomType] || { title: roomType, icon: null, color: '' };
          const grouped = roomParticipants.reduce((acc, p) => {
            const key = p.roomNumber || '__no_room__';
            if (!acc[key]) acc[key] = [];
            acc[key].push(p);
            return acc;
          }, {} as Record<string, Participant[]>);

          return (
            <Card key={roomType}>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <span className={config.color}>{config.icon}</span>
                  {config.title}
                  <Badge variant="secondary">{roomParticipants.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {Object.entries(grouped).sort(([a], [b]) => {
                    if (a === '__no_room__') return 1;
                    if (b === '__no_room__') return -1;
                    return a.localeCompare(b, undefined, { numeric: true });
                  }).map(([roomNum, roomPals]) => (
                    <div key={roomNum} className="border rounded-lg p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">
                          {roomNum === '__no_room__' ? t('withoutRoomNumber') : `${t('room')} ${roomNum}`}
                        </span>
                        <Badge variant="outline" className="text-xs">{roomPals.length}</Badge>
                      </div>
                      {roomPals.map(p => (
                        <div key={p.id} className="text-sm flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">{p.registrationNo}</span>
                          <span>{p.fullName}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Room distribution by number */}
        {Object.keys(roomsByNumber).length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <BedDouble className="size-5 text-primary" />
                {t('roomDistribution')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {Object.entries(roomsByNumber).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([roomNum, roomPals]) => (
                  <div key={roomNum} className="border rounded-lg p-2 text-center">
                    <p className="font-bold text-sm">{t('room')} {roomNum}</p>
                    <p className="text-xs text-muted-foreground">{roomPals.map(p => p.fullName).join(', ')}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  // ============ PAYMENTS SECTION ============
  const PaymentsSection = () => {
    if (participants.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <CreditCard className="size-12 mb-4 opacity-50" />
          <p className="text-lg font-medium">{t('noParticipants')}</p>
        </div>
      );
    }

    const totalAmount = paymentParticipants.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalPaid = paymentParticipants.reduce((sum, p) => sum + p.paidAmount, 0);
    const totalRemaining = paymentParticipants.reduce((sum, p) => sum + p.remainingAmount, 0);

    return (
      <div className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border-r-4 border-r-sky-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{t('totalAmountLabel')}</p>
              <p className="text-2xl font-bold">{formatCurrency(totalAmount)} {t('currency')}</p>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-emerald-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{t('paidAmountLabel')}</p>
              <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalPaid)} {t('currency')}</p>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-red-500">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">{t('remainingAmountLabel')}</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(totalRemaining)} {t('currency')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex gap-2 items-center">
          <Select value={filterPayment || 'all'} onValueChange={(v) => setFilterPayment(v === 'all' ? '' : v)}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder={t('paymentStatus')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('all')}</SelectItem>
              <SelectItem value="تم الدفع كاملاً">{t('paidFullValue')}</SelectItem>
              <SelectItem value="دفع جزئي (عربون)">{t('paidDepositValue')}</SelectItem>
              <SelectItem value="لم يدفع">{t('notPaidValue')}</SelectItem>
              <SelectItem value="في الانتظار">{t('pendingValue')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="border rounded-lg overflow-hidden">
          <ScrollArea className="max-h-[600px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">#</TableHead>
                  <TableHead>{t('name')}</TableHead>
                  <TableHead>{t('paymentStatus')}</TableHead>
                  <TableHead>{t('totalAmountLabel')}</TableHead>
                  <TableHead>{t('paidAmountLabel')}</TableHead>
                  <TableHead>{t('remainingAmountLabel')}</TableHead>
                  <TableHead className="hidden md:table-cell">{t('paymentMethod')}</TableHead>
                  <TableHead className="hidden lg:table-cell">{t('receiptNo')}</TableHead>
                  <TableHead className="w-[100px]">{t('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentParticipants.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono">{p.registrationNo}</TableCell>
                    <TableCell className="font-medium">{p.fullName}</TableCell>
                    <TableCell><PaymentStatusBadge status={p.paymentStatus} lang={lang} /></TableCell>
                    <TableCell>{formatCurrency(p.totalAmount)} {t('currency')}</TableCell>
                    <TableCell className="text-emerald-600">{formatCurrency(p.paidAmount)} {t('currency')}</TableCell>
                    <TableCell className={p.remainingAmount > 0 ? 'text-red-600' : ''}>{formatCurrency(p.remainingAmount)} {t('currency')}</TableCell>
                    <TableCell className="hidden md:table-cell">{paymentMethodDisplay(p.paymentMethod, lang)}</TableCell>
                    <TableCell className="hidden lg:table-cell">{p.receiptNo}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)} className="size-8">
                        <Edit3 className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </div>
    );
  };

  // ============ FINANCE SECTION ============
  const FinanceSection = () => {
    const totalIncome = dashboard?.transactions?.totalIncome || 0;
    const totalExpenses = dashboard?.transactions?.totalExpenses || 0;
    const netProfit = dashboard?.transactions?.netProfit || 0;
    const regIncome = dashboard?.transactions?.registrationIncome || 0;
    const isProfit = netProfit >= 0;

    return (
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-r-4 border-r-emerald-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('totalIncome')}</p>
                  <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalIncome + regIncome)} {t('currency')}</p>
                </div>
                <div className="size-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <TrendingUp className="size-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-red-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('totalExpenses')}</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(totalExpenses)} {t('currency')}</p>
                </div>
                <div className="size-10 rounded-full bg-red-100 flex items-center justify-center">
                  <TrendingDown className="size-5 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className={`border-r-4 ${isProfit ? 'border-r-emerald-500' : 'border-r-red-500'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{isProfit ? t('netProfit') : t('loss')}</p>
                  <p className={`text-2xl font-bold ${isProfit ? 'text-emerald-600' : 'text-red-600'}`}>
                    {formatCurrency(Math.abs(netProfit))} {t('currency')}
                  </p>
                </div>
                <div className={`size-10 rounded-full ${isProfit ? 'bg-emerald-100' : 'bg-red-100'} flex items-center justify-center`}>
                  <Wallet className={`size-5 ${isProfit ? 'text-emerald-600' : 'text-red-600'}`} />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-r-4 border-r-sky-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t('registrationIncome')}</p>
                  <p className="text-2xl font-bold text-sky-600">{formatCurrency(regIncome)} {t('currency')}</p>
                </div>
                <div className="size-10 rounded-full bg-sky-100 flex items-center justify-center">
                  <Users className="size-5 text-sky-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Income Section */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <ArrowUpCircle className="size-5 text-emerald-600" />
                {t('incomeSection')}
              </CardTitle>
              <Button size="sm" onClick={() => openAddTransaction('مدخول')} className="gap-1">
                <Plus className="size-3.5" />
                {t('addIncome')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {incomeTransactions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{t('noTransactions')}</p>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <ScrollArea className="max-h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('transactionDate')}</TableHead>
                        <TableHead>{t('transactionCategory')}</TableHead>
                        <TableHead>{t('transactionDescription')}</TableHead>
                        <TableHead>{t('transactionAmount')}</TableHead>
                        <TableHead className="hidden md:table-cell">{t('transactionReceiptNo')}</TableHead>
                        <TableHead className="hidden md:table-cell">{t('transactionPaymentMethod')}</TableHead>
                        <TableHead className="w-[80px]">{t('actions')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {incomeTransactions.map((tr) => (
                        <TableRow key={tr.id}>
                          <TableCell className="text-sm">{tr.date}</TableCell>
                          <TableCell><Badge variant="outline">{categoryDisplay(tr.category, lang)}</Badge></TableCell>
                          <TableCell className="max-w-[200px] truncate">{tr.description}</TableCell>
                          <TableCell className="font-semibold text-emerald-600">{formatCurrency(tr.amount)} {t('currency')}</TableCell>
                          <TableCell className="hidden md:table-cell">{tr.receiptNo}</TableCell>
                          <TableCell className="hidden md:table-cell">{paymentMethodDisplay(tr.paymentMethod, lang)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openEditTransaction(tr)} className="size-7">
                                <Edit3 className="size-3" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => { setDeletingTransactionId(tr.id); setDeleteTransactionDialogOpen(true); }} className="size-7 text-red-500">
                                <Trash2 className="size-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense Section */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <ArrowDownCircle className="size-5 text-red-600" />
                {t('expenseSection')}
              </CardTitle>
              <Button size="sm" variant="destructive" onClick={() => openAddTransaction('مصروف')} className="gap-1">
                <Plus className="size-3.5" />
                {t('addExpense')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {expenseTransactions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{t('noTransactions')}</p>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <ScrollArea className="max-h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('transactionDate')}</TableHead>
                        <TableHead>{t('transactionCategory')}</TableHead>
                        <TableHead>{t('transactionDescription')}</TableHead>
                        <TableHead>{t('transactionAmount')}</TableHead>
                        <TableHead className="hidden md:table-cell">{t('transactionReceiptNo')}</TableHead>
                        <TableHead className="hidden md:table-cell">{t('transactionPaymentMethod')}</TableHead>
                        <TableHead className="w-[80px]">{t('actions')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {expenseTransactions.map((tr) => (
                        <TableRow key={tr.id}>
                          <TableCell className="text-sm">{tr.date}</TableCell>
                          <TableCell><Badge variant="outline">{categoryDisplay(tr.category, lang)}</Badge></TableCell>
                          <TableCell className="max-w-[200px] truncate">{tr.description}</TableCell>
                          <TableCell className="font-semibold text-red-600">{formatCurrency(tr.amount)} {t('currency')}</TableCell>
                          <TableCell className="hidden md:table-cell">{tr.receiptNo}</TableCell>
                          <TableCell className="hidden md:table-cell">{paymentMethodDisplay(tr.paymentMethod, lang)}</TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openEditTransaction(tr)} className="size-7">
                                <Edit3 className="size-3" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => { setDeletingTransactionId(tr.id); setDeleteTransactionDialogOpen(true); }} className="size-7 text-red-500">
                                <Trash2 className="size-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const categories = transactionForm.type === 'مدخول' ? INCOME_CATEGORIES_AR : EXPENSE_CATEGORIES_AR;

  return (
    <div className="min-h-screen flex flex-col bg-background" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header */}
      <header className="border-b bg-card shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-lg font-bold leading-tight">{t('appTitle')}</h1>
                <p className="text-xs text-muted-foreground">{t('appSubtitle')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={t('projectSelect')} />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      <div className="flex items-center gap-2">
                        <ProjectStatusBadge status={p.status} lang={lang} />
                        <span className="font-medium">{p.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              {selectedProject && (
                <Button variant="ghost" size="icon" onClick={() => openEditProject(selectedProject)} className="size-9">
                  <Settings2 className="size-4" />
                </Button>
              )}
              <Button variant="outline" size="icon" onClick={openAddProject} className="size-9">
                <Plus className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
                className="size-9"
              >
                <Globe className="size-4" />
              </Button>
            </div>
          </div>
          {/* Project info bar */}
          {selectedProject && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{selectedProject.name}</span>
              <ProjectStatusBadge status={selectedProject.status} lang={lang} />
              {selectedProject.trainer && <span>• {selectedProject.trainer}</span>}
              {selectedProject.location && <span>• {selectedProject.location}</span>}
              {selectedProject.startDate && <span>• {selectedProject.startDate}</span>}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        {!selectedProjectId ? (
          <NoProjectSelected />
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 flex flex-wrap">
              <TabsTrigger value="dashboard" className="gap-1.5">
                <LayoutDashboard className="size-4" />
                {t('tabDashboard')}
              </TabsTrigger>
              <TabsTrigger value="participants" className="gap-1.5">
                <Users className="size-4" />
                {t('tabParticipants')}
              </TabsTrigger>
              <TabsTrigger value="rooms" className="gap-1.5">
                <BedDouble className="size-4" />
                {t('tabRooms')}
              </TabsTrigger>
              <TabsTrigger value="payments" className="gap-1.5">
                <CreditCard className="size-4" />
                {t('tabPayments')}
              </TabsTrigger>
              <TabsTrigger value="finance" className="gap-1.5">
                <Wallet className="size-4" />
                {t('tabFinance')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard"><DashboardSection /></TabsContent>
            <TabsContent value="participants"><ParticipantsSection /></TabsContent>
            <TabsContent value="rooms"><RoomsSection /></TabsContent>
            <TabsContent value="payments"><PaymentsSection /></TabsContent>
            <TabsContent value="finance"><FinanceSection /></TabsContent>
          </Tabs>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          {t('footer')} © {new Date().getFullYear()}
        </div>
      </footer>

      {/* ============ PROJECT DIALOG ============ */}
      <Dialog open={projectDialogOpen} onOpenChange={setProjectDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingProjectId ? t('editProject') : t('createProject')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t('projectName')} *</Label>
              <Input value={projectForm.name} onChange={(e) => setProjectForm(prev => ({ ...prev, name: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>{t('projectDescription')}</Label>
              <Textarea value={projectForm.description} onChange={(e) => setProjectForm(prev => ({ ...prev, description: e.target.value }))} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('projectStartDate')}</Label>
                <Input type="date" value={projectForm.startDate} onChange={(e) => setProjectForm(prev => ({ ...prev, startDate: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>{t('projectEndDate')}</Label>
                <Input type="date" value={projectForm.endDate} onChange={(e) => setProjectForm(prev => ({ ...prev, endDate: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('projectLocation')}</Label>
                <Input value={projectForm.location} onChange={(e) => setProjectForm(prev => ({ ...prev, location: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>{t('projectTrainer')}</Label>
                <Input value={projectForm.trainer} onChange={(e) => setProjectForm(prev => ({ ...prev, trainer: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('projectStatus')}</Label>
              <Select value={projectForm.status} onValueChange={(v) => setProjectForm(prev => ({ ...prev, status: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="قادمة">{t('projectUpcoming')}</SelectItem>
                  <SelectItem value="جارية">{t('projectOngoing')}</SelectItem>
                  <SelectItem value="مكتملة">{t('projectCompleted')}</SelectItem>
                  <SelectItem value="ملغاة">{t('projectCancelled')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setProjectDialogOpen(false)}>{t('cancel')}</Button>
            <Button onClick={handleProjectSave} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin ml-2" /> : null}
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============ PARTICIPANT DIALOG ============ */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? t('editParticipant') : t('addNewParticipant')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><Users className="size-4 text-primary" /> {t('basicInfo')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2 sm:col-span-2">
                  <Label>{t('fullName')} *</Label>
                  <Input value={form.fullName} onChange={(e) => updateForm('fullName', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('phone')}</Label>
                  <Input value={form.phone} onChange={(e) => updateForm('phone', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('email')}</Label>
                  <Input type="email" value={form.email} onChange={(e) => updateForm('email', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('jobTitle')}</Label>
                  <Input value={form.jobTitle} onChange={(e) => updateForm('jobTitle', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('organization')}</Label>
                  <Input value={form.organization} onChange={(e) => updateForm('organization', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('city')}</Label>
                  <Input value={form.city} onChange={(e) => updateForm('city', e.target.value)} />
                </div>
              </div>
            </div>
            <Separator />
            {/* Payment Info */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><CreditCard className="size-4 text-primary" /> {t('paymentInfo')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('paymentStatus')}</Label>
                  <Select value={form.paymentStatus} onValueChange={(v) => updateForm('paymentStatus', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="في الانتظار">{t('pendingValue')}</SelectItem>
                      <SelectItem value="تم الدفع كاملاً">{t('paidFullValue')}</SelectItem>
                      <SelectItem value="دفع جزئي (عربون)">{t('paidDepositValue')}</SelectItem>
                      <SelectItem value="لم يدفع">{t('notPaidValue')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('totalAmountLabel')}</Label>
                  <Input type="number" value={form.totalAmount || ''} onChange={(e) => updateForm('totalAmount', parseFloat(e.target.value) || 0)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('paidAmountLabel')}</Label>
                  <Input type="number" value={form.paidAmount || ''} onChange={(e) => updateForm('paidAmount', parseFloat(e.target.value) || 0)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('remainingAmountLabel')}</Label>
                  <Input type="number" value={form.remainingAmount} readOnly className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <Label>{t('lastPaymentDate')}</Label>
                  <Input type="date" value={form.lastPaymentDate} onChange={(e) => updateForm('lastPaymentDate', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('paymentMethod')}</Label>
                  <Select value={form.paymentMethod || '_none'} onValueChange={(v) => updateForm('paymentMethod', v === '_none' ? '' : v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">-</SelectItem>
                      <SelectItem value="تحويل بنكي">{t('bankTransfer')}</SelectItem>
                      <SelectItem value="بريد الجزائر (CCP)">{t('ccp')}</SelectItem>
                      <SelectItem value="بريدي موب (BaridiMob)">{t('baridimob')}</SelectItem>
                      <SelectItem value="فيزا">{t('visa')}</SelectItem>
                      <SelectItem value="نقدي">{t('cash')}</SelectItem>
                      <SelectItem value="أخرى">{t('other')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('receiptNo')}</Label>
                  <Input value={form.receiptNo} onChange={(e) => updateForm('receiptNo', e.target.value)} />
                </div>
              </div>
            </div>
            <Separator />
            {/* Accommodation Info */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><BedDouble className="size-4 text-primary" /> {t('accommodationInfo')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('roomType')}</Label>
                  <Select value={form.roomType} onValueChange={(v) => updateForm('roomType', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="لا يحتاج غرفة">{t('noRoomValue')}</SelectItem>
                      <SelectItem value="غرفة فردية">{t('singleRoomValue')}</SelectItem>
                      <SelectItem value="غرفة ثنائية">{t('doubleRoomValue')}</SelectItem>
                      <SelectItem value="غرفة ثلاثية">{t('tripleRoomValue')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('roomNumber')}</Label>
                  <Input value={form.roomNumber} onChange={(e) => updateForm('roomNumber', e.target.value)} />
                </div>
                {form.roomType !== 'لا يحتاج غرفة' && form.roomType !== 'غرفة فردية' && (
                  <>
                    <div className="space-y-2">
                      <Label>{t('roommate1')}</Label>
                      <Input value={form.roommate1} onChange={(e) => updateForm('roommate1', e.target.value)} />
                    </div>
                    {form.roomType === 'غرفة ثلاثية' && (
                      <div className="space-y-2">
                        <Label>{t('roommate2')}</Label>
                        <Input value={form.roommate2} onChange={(e) => updateForm('roommate2', e.target.value)} />
                      </div>
                    )}
                  </>
                )}
                <div className="space-y-2">
                  <Label>{t('checkInDate')}</Label>
                  <Input type="date" value={form.checkInDate} onChange={(e) => updateForm('checkInDate', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('checkOutDate')}</Label>
                  <Input type="date" value={form.checkOutDate} onChange={(e) => updateForm('checkOutDate', e.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>{t('accommodationNotes')}</Label>
                  <Input value={form.accommodationNotes} onChange={(e) => updateForm('accommodationNotes', e.target.value)} />
                </div>
              </div>
            </div>
            <Separator />
            {/* Admin Info */}
            <div className="space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><FileText className="size-4 text-primary" /> {t('adminInfo')}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('registrationStatusLabel')}</Label>
                  <Select value={form.registrationStatus} onValueChange={(v) => updateForm('registrationStatus', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="معلق">{t('suspendedValue')}</SelectItem>
                      <SelectItem value="مؤكد">{t('confirmedValue')}</SelectItem>
                      <SelectItem value="ملغي">{t('cancelledValue')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('attendanceStatus')}</Label>
                  <Select value={form.attendanceStatus || '_none'} onValueChange={(v) => updateForm('attendanceStatus', v === '_none' ? '' : v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="_none">-</SelectItem>
                      <SelectItem value="حاضر">{t('present')}</SelectItem>
                      <SelectItem value="غائب">{t('absent')}</SelectItem>
                      <SelectItem value="تأخر">{t('late')}</SelectItem>
                      <SelectItem value="انسحب">{t('withdrew')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('certificateStatus')}</Label>
                  <Select value={form.certificateStatus} onValueChange={(v) => updateForm('certificateStatus', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="لم تصدر">{t('notIssuedValue')}</SelectItem>
                      <SelectItem value="صدرت">{t('issuedValue')}</SelectItem>
                      <SelectItem value="مستبعد">{t('excludedValue')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t('registrationDate')}</Label>
                  <Input type="date" value={form.registrationDate} onChange={(e) => updateForm('registrationDate', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>{t('registeredBy')}</Label>
                  <Input value={form.registeredBy} onChange={(e) => updateForm('registeredBy', e.target.value)} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>{t('notes')}</Label>
                  <Textarea value={form.notes} onChange={(e) => updateForm('notes', e.target.value)} rows={2} />
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{t('cancel')}</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin ml-2" /> : null}
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============ DELETE PARTICIPANT DIALOG ============ */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirmDeleteMsg')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">{t('delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ============ DELETE PROJECT DIALOG ============ */}
      <AlertDialog open={deleteProjectDialogOpen} onOpenChange={setDeleteProjectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteProject')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirmDeleteProject')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleProjectDelete} className="bg-red-600 hover:bg-red-700">{t('delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ============ TRANSACTION DIALOG ============ */}
      <Dialog open={transactionDialogOpen} onOpenChange={setTransactionDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingTransactionId
                ? t('editTransaction')
                : transactionForm.type === 'مدخول' ? t('addIncome') : t('addExpense')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t('transactionType')}</Label>
              <Select value={transactionForm.type} onValueChange={(v) => setTransactionForm(prev => ({ ...prev, type: v, category: '' }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="مدخول">{t('income')}</SelectItem>
                  <SelectItem value="مصروف">{t('expense')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('transactionCategory')}</Label>
              <Select value={transactionForm.category || '_none'} onValueChange={(v) => setTransactionForm(prev => ({ ...prev, category: v === '_none' ? '' : v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="_none">-</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{categoryDisplay(cat, lang)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('transactionDescription')} *</Label>
              <Input value={transactionForm.description} onChange={(e) => setTransactionForm(prev => ({ ...prev, description: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('transactionAmount')} *</Label>
                <Input type="number" value={transactionForm.amount || ''} onChange={(e) => setTransactionForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))} />
              </div>
              <div className="space-y-2">
                <Label>{t('transactionDate')}</Label>
                <Input type="date" value={transactionForm.date} onChange={(e) => setTransactionForm(prev => ({ ...prev, date: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('transactionReceiptNo')}</Label>
                <Input value={transactionForm.receiptNo} onChange={(e) => setTransactionForm(prev => ({ ...prev, receiptNo: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>{t('transactionPaymentMethod')}</Label>
                <Select value={transactionForm.paymentMethod || '_none'} onValueChange={(v) => setTransactionForm(prev => ({ ...prev, paymentMethod: v === '_none' ? '' : v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">-</SelectItem>
                    <SelectItem value="تحويل بنكي">{t('bankTransfer')}</SelectItem>
                    <SelectItem value="بريد الجزائر (CCP)">{t('ccp')}</SelectItem>
                    <SelectItem value="بريدي موب (BaridiMob)">{t('baridimob')}</SelectItem>
                    <SelectItem value="فيزا">{t('visa')}</SelectItem>
                    <SelectItem value="نقدي">{t('cash')}</SelectItem>
                    <SelectItem value="أخرى">{t('other')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('transactionNotes')}</Label>
              <Textarea value={transactionForm.notes} onChange={(e) => setTransactionForm(prev => ({ ...prev, notes: e.target.value }))} rows={2} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setTransactionDialogOpen(false)}>{t('cancel')}</Button>
            <Button onClick={handleTransactionSave} disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin ml-2" /> : null}
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ============ DELETE TRANSACTION DIALOG ============ */}
      <AlertDialog open={deleteTransactionDialogOpen} onOpenChange={setDeleteTransactionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteTransaction')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirmDeleteTransaction')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleTransactionDelete} className="bg-red-600 hover:bg-red-700">{t('delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ============ IMPORT DIALOG ============ */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('importTitle')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{t('importHint')}</p>
            <div className="space-y-2">
              <Label>{t('importMode')}</Label>
              <Select value={importMode} onValueChange={(v) => setImportMode(v as 'append' | 'replace')}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="append">{t('appendMode')}</SelectItem>
                  <SelectItem value="replace">{t('replaceMode')}</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {importMode === 'append' ? t('appendModeDesc') : t('replaceModeDesc')}
              </p>
            </div>
            <div className="space-y-2">
              <Label>{t('selectFile')}</Label>
              <Input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              />
              <p className="text-xs text-muted-foreground">{t('supportedFormats')}</p>
            </div>
            {importError && (
              <div className="flex items-center gap-2 text-sm text-red-600">
                <AlertTriangle className="size-4" />
                {importError}
              </div>
            )}
            {importResults && (
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <h4 className="font-semibold">{t('importResults')}</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div><span className="text-muted-foreground">{t('totalRows')}:</span> {importResults.total}</div>
                  <div><span className="text-emerald-600">{t('importedRows')}:</span> {importResults.imported}</div>
                  <div><span className="text-red-600">{t('skippedRows')}:</span> {importResults.skipped}</div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setImportDialogOpen(false)}>{t('cancel')}</Button>
            <Button onClick={handleImport} disabled={importing}>
              {importing ? <Loader2 className="size-4 animate-spin ml-2" /> : <Upload className="size-4 ml-2" />}
              {importing ? t('importing') : t('import')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
