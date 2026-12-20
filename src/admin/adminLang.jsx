import { createContext, useCallback, useContext, useMemo, useState } from 'react'

// Admin console text. The console has its own language switch, separate from the storefront.
const S = {
  ar: {
    console: 'لوحة التحكم', loginTitle: 'دخول الإدارة', email: 'البريد الإلكتروني', password: 'كلمة المرور', login: 'دخول', wait: 'لحظة',
    badLogin: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', notAdmin: 'هذا الحساب ليس لديه صلاحية الإدارة.', signOut: 'تسجيل الخروج', viewStore: 'عرض المتجر',
    orders: 'الطلبات', catalog: 'المنتجات والأقسام', shipping: 'الشحن', site: 'تعديل الموقع', settings: 'الإعدادات',
    products: 'المنتجات', categories: 'الأقسام',
    save: 'حفظ', saving: 'جارٍ الحفظ', saved: 'تم الحفظ', failed: 'تعذّر الحفظ. حاول مرة أخرى.', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', add: 'إضافة', close: 'إغلاق',
    confirmDelete: 'هل أنت متأكد من الحذف؟ لا يمكن التراجع.', loading: 'جارٍ التحميل', retry: 'إعادة المحاولة', loadFailed: 'تعذّر تحميل البيانات.',
    // orders
    all: 'الكل', searchOrders: 'ابحث بالكود أو الاسم أو الموبايل', noOrders: 'لا توجد طلبات.',
    s_new: 'جديد', s_confirmed: 'مؤكد', s_shipped: 'تم الشحن', s_delivered: 'تم التسليم', s_cancelled: 'ملغي',
    lowStock: 'مخزون منخفض', customer: 'العميل', phone: 'الموبايل', address: 'العنوان', notes: 'ملاحظات', items: 'المنتجات',
    subtotal: 'المجموع الفرعي', shippingFee: 'الشحن', total: 'الإجمالي', status: 'الحالة', whatsappCustomer: 'واتساب العميل', call: 'اتصال',
    cancelWarn: 'إلغاء الطلب يُرجع الكميات إلى المخزون ولا يمكن التراجع عنه. متابعة؟', statusFailed: 'تعذّر تغيير الحالة.',
    // catalog
    newProduct: 'منتج جديد', newCategory: 'قسم جديد', nameAr: 'الاسم بالعربية', nameEn: 'الاسم بالإنجليزية', descAr: 'الوصف بالعربية', descEn: 'الوصف بالإنجليزية',
    price: 'السعر (ج.م)', compareAt: 'السعر قبل الخصم (اختياري)', stock: 'الكمية المتاحة', category: 'القسم', noCategory: 'بدون قسم', active: 'ظاهر في المتجر', hidden: 'مخفي',
    images: 'الصور', upload: 'رفع صورة', uploading: 'جارٍ الرفع', makeMain: 'جعلها الرئيسية', removeImage: 'حذف الصورة', imgRules: 'JPG أو PNG أو WebP، حتى 3 ميجابايت.', imgBad: 'ملف غير مسموح به. الحد 3 ميجابايت من JPG أو PNG أو WebP.',
    slug: 'الرابط (إنجليزي صغير وشرطات)', slugBad: 'الرابط يقبل حروفًا إنجليزية صغيرة وأرقامًا وشرطات فقط.', sort: 'الترتيب',
    needNames: 'اكتب الاسم بالعربية والإنجليزية.', needPrice: 'اكتب سعرًا صحيحًا.', needStock: 'اكتب كمية صحيحة.', slugTaken: 'هذا الرابط مستخدم بالفعل.',
    deleteBlocked: 'لا يمكن الحذف لأنه مرتبط بطلبات أو منتجات. يمكنك إخفاؤه بدلًا من حذفه.', noProducts: 'لا توجد منتجات.', noCategories: 'لا توجد أقسام.',
    // shipping
    shipTitle: 'أسعار الشحن حسب المحافظة', shipHelp: 'حدد سعر الشحن لكل محافظة، وأوقف المحافظة إذا كنت لا تشحن إليها. العميل يرى المحافظات المفعّلة فقط.',
    governorate: 'المحافظة', fee: 'سعر الشحن', enabled: 'مفعّلة', applyAll: 'تطبيق على الكل', applyAllHelp: 'سعر موحد لكل المحافظات', freeOver: 'شحن مجاني للطلبات من (ج.م)', freeOverHelp: 'اتركه فارغًا لإيقاف الشحن المجاني.',
    unsaved: 'تغييرات غير محفوظة', saveAll: 'حفظ التغييرات', addGov: 'إضافة منطقة', revert: 'تراجع',
    // site editor
    siteTitle: 'تعديل الموقع من المعاينة', siteHelp: 'اضغط على أي نص في المعاينة لتعديله. كل تعديل يُحفظ كمسودة ولا يظهر للزبائن إلا بعد النشر.',
    page: 'الصفحة', phone_: 'موبايل', desktop: 'كمبيوتر', refresh: 'تحديث المعاينة', pickText: 'اختر نصًا من المعاينة', orPick: 'أو اختر من القائمة',
    textAr: 'النص بالعربية', textEn: 'النص بالإنجليزية', resetDefault: 'العودة للنص الأصلي', resetDone: 'تمت العودة للنص الأصلي.', maxChars: 'الحد 600 حرف.',
    pHome: 'الرئيسية', pShop: 'المتجر', pAbout: 'من نحن', pShip: 'الشحن', pCart: 'السلة',
    // settings
    // site editor v2
    undoAct: 'تراجع', redoAct: 'إعادة', pnText: 'النصوص', pnStyle: 'الألوان والخطوط', pnImages: 'الصور والشعار', pnSections: 'الأقسام', pnBanner: 'البانر والعروض', pnMenu: 'القوائم والروابط', pnLegal: 'الصفحات القانونية', pnHistory: 'السجل',
    stSaving: 'جارٍ حفظ المسودة', stSaved: 'تم حفظ المسودة', stErr: 'تعذّر حفظ المسودة', stLive: 'مطابق للموقع المنشور', stChanged: 'تغييرات غير منشورة',
    publish: 'نشر على الموقع', publishNote: 'ملاحظة عن هذه النسخة (اختياري)', publishNow: 'انشر الآن', published: 'تم النشر. الموقع يعرض التغييرات الآن.', publishFailed: 'تعذّر النشر. حاول مرة أخرى.',
    discard: 'تجاهل التغييرات', discardWarn: 'سيتم الرجوع لآخر نسخة منشورة وفقدان المسودة. متابعة؟',
    primaryColor: 'اللون الرئيسي', secondaryColor: 'اللون الثانوي', bgColor: 'لون الخلفية', fontBody: 'خط الموقع', fontLogo: 'خط اسم المتجر', corners: 'استدارة الحواف',
    cSharp: 'خفيفة', cMid: 'متوسطة', cRound: 'كبيرة', lowContrast: 'هذا اللون لا يظهر بوضوح مع النص الأبيض. جرّب لونًا أغمق ليسهل القراءة.', resetStyle: 'العودة للألوان والخطوط الأصلية',
    logoImg: 'شعار المتجر', logoHelp: 'يظهر بدل اسم المتجر في أعلى الموقع. الأفضل PNG بخلفية شفافة.', heroImg: 'صورة الواجهة الرئيسية', heroHelp: 'إن لم تحدد صورة تُستخدم صورة أحدث منتج.',
    uploadImg: 'رفع صورة', replaceImg: 'استبدال', removeImg: 'إزالة',
    secHelp: 'أخفِ أي جزء لا تريده في الموقع.', sec_announce: 'شريط الإعلان العلوي', sec_hero: 'الواجهة الرئيسية', sec_cats: 'الأقسام', sec_new: 'أحدث المنتجات', sec_features: 'المميزات',
    bnOn: 'إظهار بانر العروض', bnAr: 'نص البانر بالعربية', bnEn: 'نص البانر بالإنجليزية', bnLink: 'الرابط (اختياري)', bnLinkHelp: 'مسار داخلي مثل /shop أو رابط يبدأ بـ https://', bnTone: 'لون البانر', tGold: 'ذهبي', tGreen: 'أخضر', tDark: 'داكن',
    mnHeader: 'القائمة العلوية', mnFooter: 'روابط أسفل الموقع', lnAr: 'العنوان بالعربية', lnEn: 'العنوان بالإنجليزية', lnTo: 'الرابط', addLink: 'إضافة رابط', moveUp: 'أعلى', moveDown: 'أسفل', resetMenu: 'العودة للقائمة الأصلية',
    badLink: 'الرابط غير صالح. استخدم مسارًا مثل /shop أو رابط https://.',
    lgPrivacy: 'سياسة الخصوصية', lgTerms: 'الشروط والأحكام', lgHelp: 'اكتب كل فقرة في سطر منفصل. ابدأ السطر بعلامة ## ليصبح عنوانًا. النصوص الأصلية مسودات، فراجعها مع مختص قبل الإطلاق.', lgReset: 'العودة للنص الأصلي',
    hsHelp: 'كل مرة تنشر فيها تُحفظ نسخة. اضغط استرجاع لتحميل نسخة قديمة في المسودة، ثم انشرها لتظهر في الموقع.', hsLive: 'المنشورة الآن', hsRestore: 'استرجاع', hsRestored: 'تم تحميل النسخة في المسودة. انشرها لتظهر في الموقع.', hsEmpty: 'لا توجد نسخ منشورة بعد.', hsNoNote: 'بدون ملاحظة',
    storeSettings: 'إعدادات المتجر', storeNameAr: 'اسم المتجر بالعربية', storeNameEn: 'اسم المتجر بالإنجليزية', whatsapp: 'رقم واتساب (بالأرقام مع كود الدولة)', instagram: 'حساب إنستجرام',
  },
  en: {
    console: 'Admin console', loginTitle: 'Admin sign in', email: 'Email', password: 'Password', login: 'Sign in', wait: 'One moment',
    badLogin: 'Incorrect email or password.', notAdmin: 'This account does not have admin access.', signOut: 'Sign out', viewStore: 'View store',
    orders: 'Orders', catalog: 'Products and categories', shipping: 'Shipping', site: 'Edit site', settings: 'Settings',
    products: 'Products', categories: 'Categories',
    save: 'Save', saving: 'Saving', saved: 'Saved', failed: 'Could not save. Try again.', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add', close: 'Close',
    confirmDelete: 'Delete this? This cannot be undone.', loading: 'Loading', retry: 'Try again', loadFailed: 'Could not load the data.',
    all: 'All', searchOrders: 'Search by code, name or mobile', noOrders: 'No orders.',
    s_new: 'New', s_confirmed: 'Confirmed', s_shipped: 'Shipped', s_delivered: 'Delivered', s_cancelled: 'Cancelled',
    lowStock: 'Low stock', customer: 'Customer', phone: 'Mobile', address: 'Address', notes: 'Notes', items: 'Items',
    subtotal: 'Subtotal', shippingFee: 'Shipping', total: 'Total', status: 'Status', whatsappCustomer: 'WhatsApp customer', call: 'Call',
    cancelWarn: 'Cancelling returns the items to stock and cannot be undone. Continue?', statusFailed: 'Could not change the status.',
    newProduct: 'New product', newCategory: 'New category', nameAr: 'Name (Arabic)', nameEn: 'Name (English)', descAr: 'Description (Arabic)', descEn: 'Description (English)',
    price: 'Price (EGP)', compareAt: 'Price before discount (optional)', stock: 'Stock', category: 'Category', noCategory: 'No category', active: 'Visible in store', hidden: 'Hidden',
    images: 'Images', upload: 'Upload image', uploading: 'Uploading', makeMain: 'Make main', removeImage: 'Remove image', imgRules: 'JPG, PNG or WebP, up to 3 MB.', imgBad: 'File not allowed. Up to 3 MB of JPG, PNG or WebP.',
    slug: 'URL slug (lowercase letters and dashes)', slugBad: 'The slug accepts lowercase English letters, digits and dashes only.', sort: 'Order',
    needNames: 'Enter the name in Arabic and English.', needPrice: 'Enter a valid price.', needStock: 'Enter a valid stock number.', slugTaken: 'This slug is already used.',
    deleteBlocked: 'It cannot be deleted because it is linked to orders or products. Hide it instead.', noProducts: 'No products.', noCategories: 'No categories.',
    shipTitle: 'Shipping fees by governorate', shipHelp: 'Set the fee for each governorate and switch off any you do not ship to. Customers see enabled governorates only.',
    governorate: 'Governorate', fee: 'Fee', enabled: 'Enabled', applyAll: 'Apply to all', applyAllHelp: 'One fee for every governorate', freeOver: 'Free shipping from (EGP)', freeOverHelp: 'Leave empty to turn free shipping off.',
    unsaved: 'Unsaved changes', saveAll: 'Save changes', addGov: 'Add area', revert: 'Undo',
    siteTitle: 'Edit the site from the preview', siteHelp: 'Click any text in the preview to edit it. Every change is saved as a draft and shows to shoppers only after you publish.',
    page: 'Page', phone_: 'Phone', desktop: 'Desktop', refresh: 'Refresh preview', pickText: 'Pick a text in the preview', orPick: 'or choose from the list',
    textAr: 'Arabic text', textEn: 'English text', resetDefault: 'Reset to default text', resetDone: 'Reset to the default text.', maxChars: 'Limit 600 characters.',
    pHome: 'Home', pShop: 'Shop', pAbout: 'About', pShip: 'Shipping', pCart: 'Cart',
    // site editor v2
    undoAct: 'Undo', redoAct: 'Redo', pnText: 'Texts', pnStyle: 'Colors and fonts', pnImages: 'Images and logo', pnSections: 'Sections', pnBanner: 'Banner and promo', pnMenu: 'Menus and links', pnLegal: 'Legal pages', pnHistory: 'History',
    stSaving: 'Saving draft', stSaved: 'Draft saved', stErr: 'Could not save the draft', stLive: 'Matches the live site', stChanged: 'Unpublished changes',
    publish: 'Publish to the live site', publishNote: 'Note about this version (optional)', publishNow: 'Publish now', published: 'Published. The live site now shows your changes.', publishFailed: 'Could not publish. Try again.',
    discard: 'Discard changes', discardWarn: 'This returns to the last published version and loses the draft. Continue?',
    primaryColor: 'Main color', secondaryColor: 'Accent color', bgColor: 'Background color', fontBody: 'Site font', fontLogo: 'Store name font', corners: 'Corner roundness',
    cSharp: 'Subtle', cMid: 'Medium', cRound: 'Large', lowContrast: 'This color has low contrast with white text. Try a darker one for easier reading.', resetStyle: 'Reset colors and fonts',
    logoImg: 'Store logo', logoHelp: 'Shown instead of the store name in the header. A PNG with a transparent background works best.', heroImg: 'Home hero image', heroHelp: 'Without one, the newest product photo is used.',
    uploadImg: 'Upload image', replaceImg: 'Replace', removeImg: 'Remove',
    secHelp: 'Hide any block you do not want on the site.', sec_announce: 'Top announcement bar', sec_hero: 'Hero', sec_cats: 'Categories', sec_new: 'New arrivals', sec_features: 'Features',
    bnOn: 'Show promo banner', bnAr: 'Banner text (Arabic)', bnEn: 'Banner text (English)', bnLink: 'Link (optional)', bnLinkHelp: 'An internal path like /shop or a link starting with https://', bnTone: 'Banner color', tGold: 'Gold', tGreen: 'Green', tDark: 'Dark',
    mnHeader: 'Header menu', mnFooter: 'Footer links', lnAr: 'Label (Arabic)', lnEn: 'Label (English)', lnTo: 'Link', addLink: 'Add link', moveUp: 'Up', moveDown: 'Down', resetMenu: 'Reset to the original menu',
    badLink: 'Invalid link. Use a path like /shop or an https:// link.',
    lgPrivacy: 'Privacy policy', lgTerms: 'Terms and conditions', lgHelp: 'Put each paragraph on its own line. Start a line with ## to make it a heading. The original texts are drafts, so have a professional review them before launch.', lgReset: 'Reset to the original text',
    hsHelp: 'Every publish saves a version. Press Restore to load an older version into the draft, then publish it to put it on the site.', hsLive: 'Live now', hsRestore: 'Restore', hsRestored: 'Loaded into the draft. Publish to put it on the live site.', hsEmpty: 'Nothing published yet.', hsNoNote: 'No note',
    storeSettings: 'Store settings', storeNameAr: 'Store name (Arabic)', storeNameEn: 'Store name (English)', whatsapp: 'WhatsApp number (digits with country code)', instagram: 'Instagram handle',
  },
}

const Ctx = createContext(null)
const KEY = 'admin_lang'

export function AdminLangProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { const v = localStorage.getItem(KEY); if (v === 'ar' || v === 'en') return v } catch { /* storage unavailable */ }
    return 'ar'
  })
  const setLang = useCallback((l) => {
    setLangState(l)
    try { localStorage.setItem(KEY, l) } catch { /* storage unavailable */ }
  }, [])
  const a = useCallback((k) => S[lang][k] ?? S.ar[k] ?? k, [lang])
  const value = useMemo(() => {
    const loc = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US'
    const nf = new Intl.NumberFormat(loc, { maximumFractionDigits: 2 })
    const df = new Intl.DateTimeFormat(lang === 'ar' ? loc : 'en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Cairo' })
    return {
      lang, setLang, a, dir: lang === 'ar' ? 'rtl' : 'ltr',
      money: (n) => `${nf.format(Number(n) || 0)} ${lang === 'ar' ? 'ج.م' : 'EGP'}`,
      date: (d) => df.format(new Date(d)),
    }
  }, [lang, setLang, a])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useA() {
  return useContext(Ctx)
}
