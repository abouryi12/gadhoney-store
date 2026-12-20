import React, { useContext } from "react";
import { LanguageContext } from "../components/LanguageContext";

export default function SalesAndDeliveryConditions() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };

  return (
    <main className="policy-page py-12 sm:py-20 page-shell" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="policy-hero text-center mb-8 sm:mb-10">
        <span className="policy-eyebrow">
          {language === "ar" ? "معلومات واضحة قبل الطلب" : "Clear information before ordering"}
        </span>
        <h1 className="section-heading">
          {language === "ar"
            ? "الشروط العامة للبيع والتوصيل"
            : "General Sales and Delivery Conditions"}
        </h1>
      </div>

      <div className="policy-content bg-[#FFFDF7] border border-[#E8A317]/45 rounded-3xl shadow-sm p-5 sm:p-10 text-[#1F4D2B]">
        <div className="space-y-5 sm:space-y-6 leading-relaxed">
          <h2 className="font-display text-2xl text-forest-900">
            {language === "ar" ? "§ 1 السريان" : "§ 1 Validity"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "(1) تسري هذه الشروط على جميع الطلبات المقدمة عبر متجر Gad Honey (عسل جاد) داخل جمهورية مصر العربية."
              : "(1) These terms apply to all orders placed through the Gad Honey online store across Egypt."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 2 مقدم الخدمة" : "§ 2 Service Provider"}
          </h2>
          <p className="mb-2 whitespace-pre-line">
            {language === "ar"
              ? "العلامة التجارية: Gad Honey (عسل جاد)\nنطاق التوصيل: جميع محافظات مصر\nطريقة الدفع: الدفع عند الاستلام (Cash on Delivery)"
              : "Brand: Gad Honey\nDelivery Area: All Egypt governorates\nPayment Method: Cash on Delivery (COD)"}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 3 إتمام الطلب والتأكيد" : "§ 3 Orders & Confirmation"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "(1) يتم اختيار المنتجات وإضافتها إلى سلة التسوق، ثم إدخال بيانات التوصيل (الاسم الكامل، رقم الواتساب، رقم هاتف إضافي، المحافظة، والعنوان بالتفصيل) وتأكيد الطلب."
              : "(1) Customers add desired products to the cart, enter delivery details (full name, WhatsApp number, alternate phone, governorate, and address), and submit the order."}
          </p>
          <p className="mb-2">
            {language === "ar"
              ? "(2) بعد تسجيل الطلب بنجاح في النظام، تتم مراجعته وتأكيده قبل الشحن لضمان دقة البيانات والتوفر في المخزون."
              : "(2) Once recorded in our system, the order is reviewed and confirmed prior to dispatch to ensure accurate delivery details and stock availability."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 4 الأسعار والدفع" : "§ 4 Pricing & Payment"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "(1) جميع الأسعار المعروضة في المتجر بالجنيه المصري (ج.م)، ويتم السداد نقداً عند استلام الطلب بالكامل."
              : "(1) All storefront prices are listed in Egyptian Pounds (EGP), and payment is settled upon delivery."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar"
              ? "§ 5 التوصيل والمسؤولية وحالات الخطأ"
              : "§ 5 Delivery, Liability, and Error Situations"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "(1) تُشحن الطلبات في أيام العمل بعد استلام الدفع (عادةً خلال 1-2 يوم). وتُوضح مواعيد التوصيل الاستثنائية على الصفحة الرئيسية أو بجانب المنتج المعني، كما يتم الإبلاغ عن أي تأخير أو عدم توفر بشكل منفصل."
              : "(1) Orders are dispatched on business days after the payment has been received (usually 1-2 days). Deviating delivery times are indicated on the homepage of the online store or for the respective product. If a product is not available or the delivery time is longer for other reasons, this will be communicated separately on our website."}
          </p>
          <p className="mb-2">
            {language === "ar"
              ? "(2) نقوم بتوصيل الطلبات إلى عنوان التوصيل بناءً على البيانات التي تقدمها. وتقع على عاتقك مسؤولية تقديم عنوان توصيل صحيح، وفي حال تعذر التوصيل بسبب عنوان خاطئ أو ناقص تتحمل أي تكاليف توصيل إضافية."
              : "(2) We deliver orders to the delivery address based on the information you provide. It is your responsibility to provide the correct delivery address. If the delivery fails due to an incorrect or incomplete delivery address, you will be responsible for any additional delivery costs."}
          </p>
          <p className="mb-2">
            {language === "ar"
              ? "(3) تنتقل مسؤولية فقدان المنتجات أو تلفها إليك أو إلى المستلم المفوض عند التسليم. إذا كان الطرد تالفاً بشكل واضح أثناء النقل، يجب عليك تقديم شكوى فورية لشركة الشحن."
              : "(3) The risk of loss or damage to the products in the order passes to you or the authorized recipient upon delivery. If the package is clearly damaged during transportation, you must immediately make a complaint to the transportation company."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 6 المعاينة والاسترجاع" : "§ 6 Inspection & Returns"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "(1) يحق للعميل فحص حالة العبوة والتأكد من سلامتها عند الاستلام، وفي حال وجود أي تلف أثناء الشحن يُرجى الإبلاغ فوراً ليتم الاستبدال أو المعالجة."
              : "(1) Customers are entitled to inspect package condition upon delivery and report any transit damage promptly for replacement or resolution."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 7 الشكاوى" : "§ 7 Complaints"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "(1) إذا كان المنتج تالفاً أو غير مطابق للطلب، يرجى التواصل مع الإدارة مع ذكر رقم الطلب وتفاصيل الملاحظة."
              : "(1) If a product is damaged or differs from your order, please report it along with your order number and details."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 8 القوة القاهرة" : "§ 8 Force Majeure"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "لا نتحمل المسؤولية عن التأخيرات الخارجة عن الإرادة مثل ظروف الشحن الطارئة أو القوة القاهرة."
              : "We are not liable for delays caused by unforeseen circumstances beyond our reasonable control or force majeure."}
          </p>

          <h2 className="font-display text-2xl text-forest-900 mt-8">
            {language === "ar" ? "§ 9 تسوية النزاعات" : "§ 9 Dispute Resolution"}
          </h2>
          <p className="mb-2">
            {language === "ar"
              ? "تُحل أي خلافات ودياً بالتواصل المباشر مع الإدارة، وفي حال تعذر ذلك يُرجع للقوانين المعمول بها في جمهورية مصر العربية."
              : "Disputes are resolved amicably first; otherwise applicable Egyptian laws apply."}
          </p>
        </div>
      </div>
    </main>
  );
}
