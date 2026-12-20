import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useShop } from '../lib/shop'
import { Icon, PageTitle, Txt, useDocTitle } from '../components/ui'

export function NotFound() {
  const { t } = useLang()
  useDocTitle(t('notFoundTitle'))
  return (
    <div className="wrap page">
      <div className="state">
        <Icon name="travel_explore" className="state-icon" />
        <h1>{t('notFoundTitle')}</h1>
        <p>{t('notFoundText')}</p>
        <Link to="/" className="btn btn-filled">{t('toHome')}</Link>
      </div>
    </div>
  )
}

export function About() {
  const { c } = useShop()
  useDocTitle(c('about.title'))
  return (
    <div className="wrap page narrow prose">
      <h1><Txt k="about.title" /></h1>
      <p className="pre"><Txt k="about.body" /></p>
    </div>
  )
}

export function Shipping() {
  const { c, allRates, settings } = useShop()
  const { t, pick, money, lang } = useLang()
  useDocTitle(c('ship.title'))
  const rates = allRates.filter((r) => r.enabled)
  return (
    <div className="wrap page narrow prose">
      <h1><Txt k="ship.title" /></h1>
      <p className="pre"><Txt k="ship.body" /></p>
      {settings.free_shipping_over > 0 && (
        <p className="notice ok"><Icon name="local_shipping" /> {t('freeOver', { n: Number(settings.free_shipping_over).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US') })}</p>
      )}
      {rates.length > 0 && (
        <>
          <h2>{t('shippingTableTitle')}</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>{t('governorate')}</th><th>{t('fee')}</th></tr></thead>
              <tbody>{rates.map((r) => <tr key={r.name_ar}><td>{pick(r, 'name')}</td><td>{money(r.fee)}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
      <p className="pre"><Txt k="ship.returns" /></p>
    </div>
  )
}

const UPDATED = '2026-12-18'

export function Privacy() {
  const { lang, t } = useLang()
  const { settings } = useShop()
  useDocTitle(t('privacy'))
  const wa = String(settings.whatsapp || '').replace(/\D/g, '')
  const ar = lang === 'ar'
  return (
    <div className="wrap page narrow prose">
      <h1>{t('privacy')}</h1>
      <p className="muted">{t('updated')}: {UPDATED}</p>
      {ar ? (
        <>
          <h2>البيانات التي نجمعها</h2>
          <p>عند إتمام الطلب نجمع الاسم ورقم الموبايل والمحافظة والعنوان وأي ملاحظات تكتبها، بالإضافة إلى تفاصيل المنتجات المطلوبة. عند إنشاء حساب اختياري نحفظ البريد الإلكتروني وكلمة المرور بشكل مشفر.</p>
          <h2>كيف نستخدم بياناتك</h2>
          <p>نستخدم البيانات فقط لتجهيز طلبك وشحنه والتواصل معك لتأكيده وتسليمه، ولعرض حالة الطلب في صفحة التتبع وفي حسابك. لا نبيع بياناتك ولا نشاركها مع أي جهة إعلانية.</p>
          <h2>مشاركة البيانات</h2>
          <p>قد نشارك الاسم والعنوان ورقم الموبايل مع شركة الشحن أو المندوب بالقدر اللازم لتسليم الطلب فقط. تُحفظ البيانات لدى مزود الاستضافة وقاعدة البيانات الذي نعتمد عليه، وتُحمى بقواعد وصول تمنع الاطلاع عليها من غيرنا.</p>
          <h2>ما نحفظه في متصفحك</h2>
          <p>نحفظ محتويات السلة واللغة المختارة في متصفحك فقط، ولا نستخدم ملفات تتبع إعلانية.</p>
          <h2>حقوقك</h2>
          <p>يمكنك طلب تصحيح بياناتك أو حذفها بالتواصل معنا{wa ? ' عبر واتساب' : ''}، وسنرد عليك في أقرب وقت. قد نحتفظ بسجل الطلبات المكتملة بالقدر الذي يلزم لإدارة المتجر.</p>
          <h2>التواصل</h2>
          <p>لأي استفسار عن الخصوصية تواصل معنا من خلال وسائل التواصل المذكورة أسفل الصفحة.</p>
        </>
      ) : (
        <>
          <h2>What we collect</h2>
          <p>When you place an order we collect your name, mobile number, governorate, address and any notes you write, plus the products you ordered. If you create an optional account we store your email and a securely hashed password.</p>
          <h2>How we use it</h2>
          <p>We use your data only to prepare and ship your order, to contact you to confirm and deliver it, and to show the order status on the tracking page and in your account. We do not sell your data and we do not share it with advertisers.</p>
          <h2>Sharing</h2>
          <p>We may share your name, address and mobile number with the shipping company or courier only as needed to deliver your order. Data is stored with the hosting and database provider we rely on and is protected by access rules that stop others from reading it.</p>
          <h2>What stays in your browser</h2>
          <p>Your cart and chosen language are saved in your browser only. We do not use advertising trackers.</p>
          <h2>Your rights</h2>
          <p>You can ask us to correct or delete your data by contacting us{wa ? ' on WhatsApp' : ''} and we will reply as soon as possible. We may keep a record of completed orders as far as needed to run the store.</p>
          <h2>Contact</h2>
          <p>For any privacy question, contact us through the channels listed at the bottom of the page.</p>
        </>
      )}
    </div>
  )
}

export function Terms() {
  const { lang, t } = useLang()
  useDocTitle(t('terms'))
  const ar = lang === 'ar'
  return (
    <div className="wrap page narrow prose">
      <h1>{t('terms')}</h1>
      <p className="muted">{t('updated')}: {UPDATED}</p>
      {ar ? (
        <>
          <h2>الطلب والتأكيد</h2>
          <p>إرسال الطلب عبر الموقع يُعد طلب شراء. نتواصل معك هاتفيًا لتأكيد البيانات، وقد لا يُشحن الطلب قبل تأكيده. يجب أن تكون البيانات التي تكتبها صحيحة، خاصة رقم الموبايل والعنوان.</p>
          <h2>الأسعار والتوفر</h2>
          <p>جميع الأسعار بالجنيه المصري. الكميات المتاحة محدودة، وقد يتغير السعر أو التوفر دون إشعار مسبق. السعر المؤكد هو السعر المعروض لك وقت إرسال الطلب.</p>
          <h2>الشحن</h2>
          <p>يختلف سعر الشحن حسب المحافظة ويظهر قبل تأكيد الطلب. قد يتغير سعر الشحن مستقبلًا، لكن الطلبات المؤكدة تحتفظ بسعر الشحن الظاهر وقت الطلب.</p>
          <h2>الدفع</h2>
          <p>الدفع عند الاستلام نقدًا. يُطلب منك دفع إجمالي الطلب كما هو ظاهر في صفحة التأكيد.</p>
          <h2>الإلغاء والاستبدال والاسترجاع</h2>
          <p>للإلغاء أو الاستبدال أو الاسترجاع تواصل معنا في أقرب وقت ممكن عبر وسائل التواصل المذكورة في الموقع. تُراجع كل حالة حسب الطلب وحالة المنتج.</p>
          <h2>استخدام الموقع</h2>
          <p>يُمنع استخدام الموقع بطريقة تضر بالمتجر أو بالآخرين، أو محاولة الوصول إلى بيانات غير مصرح بها.</p>
          <h2>تعديل الشروط</h2>
          <p>قد نحدّث هذه الشروط من وقت لآخر، ويسري التحديث من تاريخ نشره في هذه الصفحة.</p>
        </>
      ) : (
        <>
          <h2>Ordering and confirmation</h2>
          <p>Submitting an order on the site is an offer to buy. We call you to confirm the details and an order may not ship before it is confirmed. The details you enter, especially your mobile number and address, must be correct.</p>
          <h2>Prices and availability</h2>
          <p>All prices are in Egyptian pounds. Stock is limited, and prices or availability may change without notice. The confirmed price is the one shown to you when you place the order.</p>
          <h2>Shipping</h2>
          <p>The shipping fee depends on the governorate and is shown before you confirm. Shipping fees may change in the future, but confirmed orders keep the fee shown when the order was placed.</p>
          <h2>Payment</h2>
          <p>Payment is cash on delivery. You pay the order total shown on the confirmation page.</p>
          <h2>Cancellation, exchange and returns</h2>
          <p>To cancel, exchange or return an order, contact us as soon as possible through the channels listed on the site. Each case is reviewed based on the order and the condition of the product.</p>
          <h2>Using the site</h2>
          <p>You may not use the site in a way that harms the store or others, or try to access data you are not authorised to see.</p>
          <h2>Changes to these terms</h2>
          <p>We may update these terms from time to time. Updates apply from the date they are published on this page.</p>
        </>
      )}
    </div>
  )
}
