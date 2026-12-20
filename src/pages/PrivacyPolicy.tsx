import React, { useContext } from "react";
import { LanguageContext } from "../components/LanguageContext";

export default function PrivacyPolicy() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };

  return (
    <main className="policy-page py-12 sm:py-20 page-shell" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="policy-hero text-center mb-8 sm:mb-10">
        <span className="policy-eyebrow">
          {language === "ar" ? "خصوصيتك وبيانات طلبك" : "Your privacy and order data"}
        </span>
        <h1 className="section-heading">
          {language === "ar" ? "سياسة الخصوصية" : "Privacy policy"}
        </h1>
      </div>

      <div className="policy-content bg-[#FFFDF7] border border-[#E8A317]/45 rounded-3xl shadow-sm p-5 sm:p-10 text-[#1F4D2B] space-y-5 sm:space-y-6">
        <div>
          <h2 className="font-display text-2xl text-forest-900 mb-4">
            {language === "ar" ? "عام" : "General"}
          </h2>
          <p className="whitespace-pre-line leading-relaxed">
            {language === "ar"
              ? "يدير هذا الموقع متجر Gad Honey (عسل جاد).\n\nنحترم خصوصيتك ونلتزم بحماية بياناتك الشخصية والتعامل معها بشفافية كاملة. يرجى قراءة سياسة الخصوصية هذه لمعرفة البيانات التي نجمعها عند استخدام المتجر أو إتمام الطلبات وكيفية استخدامها."
              : "This website is operated by Gad Honey.\n\nWe respect your privacy and are committed to protecting your personal data with full transparency. Please read this privacy policy to understand what data we collect during shopping or checkout and how it is used."}
          </p>
        </div>

        <div>
          <h2 className="font-display text-2xl text-forest-900 mb-4">
            {language === "ar"
              ? "الجهة المسؤولة عن المتجر"
              : "Store Operator"}
          </h2>
          <p className="whitespace-pre-line leading-relaxed">
            {language === "ar"
              ? "متجر Gad Honey (عسل جاد) — التوصيل داخل جمهورية مصر العربية مع الدفع عند الاستلام."
              : "Gad Honey Store — Cash on Delivery service across Egypt."}
          </p>
        </div>

        <div>
          <h2 className="font-display text-2xl text-forest-900 mb-4">
            {language === "ar"
              ? "كيف نجمع بياناتك الشخصية؟"
              : "How do we collect your personal data?"}
          </h2>
          <p className="whitespace-pre-line leading-relaxed">
            {language === "ar"
              ? "نجمع بياناتك الشخصية بشكل أساسي منك مباشرة (على سبيل المثال، عند شراء منتجاتنا من متجرنا الإلكتروني أو التواصل معنا عبر البريد الإلكتروني). وقد نجمع أيضاً بيانات شخصية تتعلق باستخدامك لموقعنا. إذا لم تزودنا بالبيانات المطلوبة، فقد لا نتمكن من تقديم المنتج أو الخدمة المطلوبة. تستند معالجة بياناتك الشخصية في هذه الحالات إلى موافقتك أو إلى أساس قانوني آخر بموجب تشريعات حماية البيانات.\n\nفي بعض الحالات قد يكون من الضروري جمع بياناتك الشخصية من طرف ثالث، مثل صاحب عملك إذا كان عميلاً لدينا، وذلك لتحقيق مصالحنا المشروعة أو مصالح الطرف الثالث.\n\nوفي بعض الحالات قد تكون معالجة بياناتك الشخصية ضرورية للامتثال لالتزام قانوني."
              : "We primarily collect your personal data directly from you (for example, when you purchase our products from our online store or communicate with us via email). We may also collect your personal data regarding the use of our website. If you do not provide the requested personal data, we may not be able to provide the requested product, service, or action. In the aforementioned cases, the processing of your personal data is based on your consent or other legal basis for processing under personal data legislation.\n\nIn some cases, it may be necessary for us to collect your personal data from a third party. For example, we may collect your personal data from your employer if your employer is our customer. The collection of information from third parties may be necessary to fulfill our or a third party's legitimate interests.\n\nIn some cases, the processing of your personal data may be necessary to comply with a legal obligation."}
          </p>
        </div>

        <div>
          <h2 className="font-display text-2xl text-forest-900 mb-4">
            {language === "ar"
              ? "ما البيانات الشخصية التي نعالجها؟"
              : "What personal data do we process?"}
          </h2>
          <p className="whitespace-pre-line leading-relaxed">
            {language === "ar"
              ? "نجمع بيانات الشحن والتوصيل التي يقدمها العميل طواعيةً عند إتمام الطلب (مثل الاسم ورقم الواتساب ورقم الهاتف البديل والمحافظة والعنوان الكامل)، وذلك لتنفيذ وتوصيل الطلبات فقط. أما تحليلات تحسين تجربة المستخدم داخل الموقع فتعتمد على معرّف جلسة مجهول الهوية دون تخزين أي أرقام هواتف أو عناوين أو أسماء."
              : "We collect only the delivery details you voluntarily provide at checkout (full name, WhatsApp number, alternate phone, governorate, and address) strictly to fulfill and deliver your order. Website analytics rely exclusively on an anonymous session identifier and never store personal names, phone numbers, or addresses."}
          </p>
        </div>

        <div>
          <h2 className="font-display text-2xl text-forest-900 mb-4">
            {language === "ar"
              ? "لأي أغراض نستخدم بياناتك الشخصية؟"
              : "For what purposes do we use your personal data?"}
          </h2>
          <p className="whitespace-pre-line leading-relaxed">
            {language === "ar"
              ? "نستخدم البيانات الشخصية التي نجمعها للأغراض التالية:\n\n- تقديم وتنفيذ الخدمات: معالجة بياناتك لتوفير المنتجات والخدمات، مثل معالجة الطلبات والمدفوعات وترتيب التوصيل وتقديم خدمة العملاء.\n- إدارة علاقات العملاء: معالجة بياناتك لإدارة العلاقة مع العملاء والرد على الاستفسارات.\n- التسويق: قد نستخدم بياناتك لإرسال مواد تسويقية أو نشرات إخبارية أو عروض إذا كنت قد وافقت على ذلك أو أبديت اهتمامك، ويمكنك إلغاء الاشتراك في أي وقت.\n- تطوير الموقع والتحليل: جمع معلومات استخدام الموقع وإجراء التحليلات والإحصائيات لتطوير الموقع وتحسينه."
              : "We use the personal data we collect for the following purposes:\n\n- Provision and implementation of services: We process your personal data to provide you with products and services, such as order processing, payment processing, arranging deliveries, and providing customer service.\n- Management of customer relationships: We process your personal data to manage customer relationships, respond to inquiries, and provide customer service.\n- Marketing: We may use your personal data to send you marketing materials, newsletters, or offers if you have given your consent or expressed interest in receiving such communications. You can unsubscribe from marketing communications at any time.\n- Website development and analysis: We collect information about the use of our website and perform analytics and statistics to develop and improve the website."}
          </p>
        </div>
      </div>
    </main>
  );
}
