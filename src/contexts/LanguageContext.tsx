import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "ar";

interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}

const translations: Translations = {
  // Navigation
  dashboard: { en: "Dashboard", ar: "لوحة التحكم" },
  materials: { en: "Material Master", ar: "سجل المواد الرئيسي" },
  newRequest: { en: "New Request", ar: "طلب جديد" },
  inbox: { en: "Approval Inbox", ar: "صندوق الموافقات" },
  admin: { en: "Admin Config", ar: "إعدادات المسؤول" },
  signOut: { en: "Sign Out", ar: "تسجيل الخروج" },
  
  // Dashboard
  pendingApprovals: { en: "Pending Approvals", ar: "موافقات معلقة" },
  approvedMTD: { en: "Approved (MTD)", ar: "تمت الموافقة (هذا الشهر)" },
  riskAlerts: { en: "Risk Alerts", ar: "تنبيهات المخاطر" },
  avgCycleTime: { en: "Avg. Cycle Time", ar: "متوسط وقت الدورة" },
  volumeVsApprovals: { en: "Request Volume vs Approvals", ar: "حجم الطلبات مقابل الموافقات" },
  riskIndex: { en: "Governance Risk Index", ar: "مؤشر مخاطر الحوكمة" },
  recentActivity: { en: "Recent Governance Activity", ar: "نشاط الحوكمة الأخير" },
  viewAllLogs: { en: "View All Logs", ar: "عرض جميع السجلات" },
  date: { en: "Date", ar: "التاريخ" },
  technicalReview: { en: "Technical Review", ar: "مراجعة فنية" },
  financialReview: { en: "Financial Review", ar: "مراجعة مالية" },
  
  // Form
  materialDefinition: { en: "Material Definition", ar: "تعريف المادة" },
  materialName: { en: "Material Name", ar: "اسم المادة" },
  category: { en: "Category", ar: "الفئة" },
  description: { en: "Description", ar: "الوصف" },
  unit: { en: "Unit", ar: "الوحدة" },
  basePrice: { en: "Base Price (USD)", ar: "السعر الأساسي (دولار)" },
  targetFactory: { en: "Target Factory", ar: "المصنع المستهدف" },
  saveDraft: { en: "Save Draft", ar: "حفظ كمسودة" },
  submitRequest: { en: "Submit Request", ar: "إرسال الطلب" },
  aiGovernanceCheck: { en: "AI Governance Check", ar: "فحص حوكمة الذكاء الاصطناعي" },
  runAnalysis: { en: "Run Analysis", ar: "بدء التحليل" },
  riskScore: { en: "Risk Score", ar: "درجة المخاطرة" },
  estDelay: { en: "Est. Delay", ar: "التأخير المتوقع" },
  bottlenecks: { en: "Potential Bottlenecks", ar: "الاختناقات المحتملة" },
  governanceRules: { en: "Governance Rules", ar: "قواعد الحوكمة" },
  selectCategory: { en: "Select Category", ar: "اختر الفئة" },
  selectFactory: { en: "Select Factory", ar: "اختر المصنع" },
  analyzing: { en: "Analyzing...", ar: "جاري التحليل..." },
  fillDetails: { en: "Fill in material details to run AI governance analysis.", ar: "أدخل تفاصيل المادة لبدء تحليل الحوكمة بالذكاء الاصطناعي." },
  rule1: { en: "Cost > $10k requires Finance Review", ar: "التكلفة > 10 آلاف دولار تتطلب مراجعة مالية" },
  rule2: { en: "Chemicals require Safety Audit", ar: "المواد الكيميائية تتطلب تدقيق سلامة" },
  rule3: { en: "New vendors require Procurement check", ar: "الموردون الجدد يتطلبون فحص مشتريات" },
  
  // Inbox
  requestDetails: { en: "Request Details", ar: "تفاصيل الطلب" },
  timeline: { en: "Timeline", ar: "الجدول الزمني" },
  reject: { en: "Reject", ar: "رفض" },
  approve: { en: "Approve", ar: "موافقة" },
  noRequests: { en: "No requests found in your inbox.", ar: "لا توجد طلبات في صندوقك." },
  selectRequest: { en: "Select a request to view details and take action.", ar: "اختر طلباً لعرض التفاصيل واتخاذ إجراء." },
  rejected: { en: "Rejected", ar: "مرفوض" },
  approved: { en: "Approved", ar: "مقبول" },
  draft: { en: "Draft", ar: "مسودة" },
  creation: { en: "Creation", ar: "إنشاء" },
  submittedForReview: { en: "Submitted for Review", ar: "تم الإرسال للمراجعة" },
  savedAsDraft: { en: "Saved as Draft", ar: "تم الحفظ كمسودة" },
  processedViaInbox: { en: "Processed via Inbox", ar: "تمت المعالجة عبر الصندوق" },
  by: { en: "by", ar: "بواسطة" },
  
  // Material Master
  searchPlaceholder: { en: "Search by name or code...", ar: "البحث بالاسم أو الكود..." },
  filter: { en: "Filter", ar: "تصفية" },
  export: { en: "Export", ar: "تصدير" },
  code: { en: "Code", ar: "الكود" },
  status: { en: "Status", ar: "الحالة" },
  price: { en: "Price", ar: "السعر" },
  noMaterials: { en: "No materials found.", ar: "لم يتم العثور على مواد." },
  active: { en: "Active", ar: "نشط" },
  
  // Login
  welcome: { en: "Welcome to MatGov", ar: "مرحباً بك في MatGov" },
  secureAccess: { en: "Secure enterprise access required. Please sign in with your corporate credentials.", ar: "مطلوب وصول مؤسسي آمن. يرجى تسجيل الدخول باستخدام بيانات اعتماد الشركة الخاصة بك." },
  signInGoogle: { en: "Sign in with Google", ar: "تسجيل الدخول باستخدام جوجل" },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("lang") as Language;
    if (savedLang) setLanguage(savedLang);
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("lang", lang);
    document.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  const isRTL = language === "ar";

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t, isRTL }}>
      <div dir={isRTL ? "rtl" : "ltr"} className={isRTL ? "font-arabic" : "font-sans"}>
        {children}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
};
