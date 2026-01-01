import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "dashboard": "Dashboard",
      "upload": "Upload Invoice",
      "history": "Invoices History",
      "categories": "Categories Setup",
      "settings": "Settings",
      "logout": "Logout",
      "dashboard_overview": "Dashboard Overview",
      "total_invoices": "Total Invoices",
      "pending_reviews": "Pending Reviews",
      "monthly_spend": "Monthly Spend",
      "recent_uploads": "Recent Uploads",
      "add_new_invoice": "Add New Invoice",
      "drag_drop_text": "Drag & drop or select invoice image/PDF",
      "upload_btn": "Upload Invoice",
      "invoice_export_tab": "Invoice Export (To POS)",
      "items_export_tab": "New Items Export (Catalog)",
      "invoice_export_desc": "Configure columns when importing Supplier Invoices.",
      "items_export_desc": "Configure columns when creating New Items.",
      "header_name": "Excel Header Name",
      "system_field": "System Field",
      "show": "Show",
      "hide": "Hide",
      "save_done": "Settings Saved Successfully!",
      "save": "Save Settings",
      "select_purpose": "Select Operation Type",
      "mode_invoice": "Invoice Import (Supplier)",
      "mode_inventory": "Create New Items",
      "analyzing": "Analyzing...",
      "start_analysis": "Start Analysis",
      "change_file": "Change File",
      "review_title": "Review Analysis",
      "export": "Export Excel",
      "review_mode_invoice": "Invoice Mode",
      "review_mode_inventory": "Create Items Mode",
      "category_list": "Category List",
      "add_new": "Add New",
      
      // New Categories Translation
      "cat_name_en": "Category Name (EN)",
      "cat_name_ar": "Category Name (AR)",
      "packaging_type": "Packaging (Box/Bag)",
      "retail_margin": "Retail Profit % (Jible)",
      "wholesale_margin": "Wholesale Profit % (Sandou2)",
      "action": "Action"
    }
  },
  ar: {
    translation: {
      "dashboard": "لوحة التحكم",
      "upload": "رفع فاتورة",
      "history": "أرشيف الفواتير",
      "categories": "إعدادات الأصناف",
      "settings": "الإعدادات العامة",
      "logout": "تسجيل الخروج",
      "dashboard_overview": "ملخص لوحة التحكم",
      "total_invoices": "مجموع الفواتير",
      "pending_reviews": "فواتير قيد المراجعة",
      "monthly_spend": "المصروف الشهري",
      "recent_uploads": "آخر الفواتير المرفوعة",
      "add_new_invoice": "إضافة فاتورة جديدة",
      "drag_drop_text": "اسحب الملف هنا أو اضغط للاختيار",
      "upload_btn": "رفع الفاتورة",
      "invoice_export_tab": "تصدير الفواتير (للكاشير)",
      "items_export_tab": "تصدير أصناف جديدة (كتالوج)",
      "invoice_export_desc": "تحكم بترتيب وأسماء الأعمدة عند استيراد فاتورة شراء.",
      "items_export_desc": "تحكم بترتيب وأسماء الأعمدة عند تعريف أصناف جديدة.",
      "header_name": "اسم العمود في الإكسل",
      "system_field": "اسم الحقل في النظام",
      "show": "إظهار",
      "hide": "إخفاء",
      "save_done": "تم حفظ الإعدادات بنجاح!",
      "save": "حفظ الإعدادات",
      "select_purpose": "نوع العملية",
      "mode_invoice": "إدخال فاتورة شراء",
      "mode_inventory": "تعريف أصناف جديدة",
      "analyzing": "جاري التحليل...",
      "start_analysis": "بدء التحليل",
      "change_file": "تغيير الملف",
      "review_title": "مراجعة وتدقيق",
      "export": "تصدير إكسل",
      "review_mode_invoice": "وضع الفاتورة",
      "review_mode_inventory": "وضع تعريف الأصناف",
      "category_list": "قائمة الأصناف",
      "add_new": "إضافة صنف",

      // ترجمة صفحة الأصناف الجديدة
      "cat_name_en": "اسم الصنف (EN)",
      "cat_name_ar": "اسم الصنف (AR)",
      "packaging_type": "نوع التعبئة (كيس/صندوق)",
      "retail_margin": "ربح المفرق (الجبلة) %",
      "wholesale_margin": "ربح الجملة (الصندوق) %",
      "action": "حذف"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;