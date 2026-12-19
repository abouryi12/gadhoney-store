import React, { useContext, useState } from "react";
import { LanguageContext } from "../components/LanguageContext";
import Spinner from "../components/Spinner";

export default function OurStory() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  const [isLoading, setIsLoading] = useState(true);
  const imageLoaded = () => {
    setIsLoading(false);
  };

  return (
    <main className="bg-[#FBF1D9]">
      <section className="relative min-h-[34svh] sm:min-h-[48svh] flex items-end overflow-hidden bg-[#1F4D2B] border-b-2 border-[#E8A317]/60">
        <div className="absolute inset-0">
          <img
            src="HHkuva1.jpg"
            alt=""
            className="h-full w-full object-cover"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F4D2B]/90 via-black/45 to-black/20" />
        </div>
        <div className="relative page-shell w-full pb-10 pt-16 sm:pb-16 sm:pt-20">
          <span className="inline-block text-xs font-bold bg-[#E8A317] text-[#1F4D2B] px-3.5 py-1 rounded-full mb-3">
            Gad Honey
          </span>
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold text-[#FBF1D9] max-w-2xl">
            {language === "ar" ? "قصتنا" : "Our story"}
          </h1>
        </div>
      </section>

      <section className="page-shell py-10 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="relative lg:sticky lg:top-28 bg-[#FFFDF7] border border-[#E8A317]/50 rounded-2xl sm:rounded-3xl p-4 shadow-sm">
              {isLoading && <Spinner />}
              <img
                className="w-full aspect-[4/5] object-cover rounded-2xl"
                src="story-apiary/apiary-07.jpg"
                alt={language === "ar" ? "منحل عسل جاد" : "Gad Honey apiary"}
                onLoad={() => imageLoaded()}
              />
              <div className="pt-4 px-2 pb-1">
                <p className="font-display text-xl font-bold text-[#1F4D2B]">
                  {language === "ar" ? "مناحل عسل جاد" : "Gad Honey Apiary"}
                </p>
                <p className="text-[#6B1B2A] text-sm sm:text-base font-bold mt-0.5">
                  {language === "ar" ? "من منحلنا لبيتك" : "From Our Apiary to Your Home"}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5 text-[#1F4D2B] text-base sm:text-lg font-medium leading-relaxed bg-[#FFFDF7] border border-[#E8A317]/55 rounded-2xl sm:rounded-3xl p-5 sm:p-10">
            <p>
              {language === "ar"
                ? "بدأت رحلة عسل جاد من شغف حقيقي بإنتاج عسل نحل طبيعي 100% خام وغير مسخن، يحافظ على كامل قيمته الغذائية وإنزيماته الطبيعية."
                : "Gad Honey started from a genuine passion for producing 100% pure, raw, and unheated honey that preserves its full nutritional value and natural enzymes."}
            </p>
            <p>
              {language === "ar"
                ? "نؤمن بأن العسل الأصيل لا يحتاج إلى أي إضافات أو معالجة حرارية، بل عناية دقيقة بالخلايا في كل موسم وفرز نقي مباشرة من المنحل."
                : "We believe authentic honey needs zero additives or heat processing—only attentive hive care throughout the season and clean extraction straight from the apiary."}
            </p>
            <p>
              {language === "ar"
                ? "نهتم في كل خطوة بجودة الفرز والتعبئة في عبوات زجاجية محكمة الإغلاق لضمان وصول المنتج طازجاً وبأعلى جودة من منحلنا لبيتك."
                : "Every step—from careful extraction to sealed glass jars—is designed to bring fresh, pure honey directly from our hives to your table."}
            </p>
            <p>
              {language === "ar"
                ? "نسعى لتقديم تجربة تسوق موثوقة وسهلة مع الدفع عند الاستلام والتوصيل لجميع محافظات مصر."
                : "We are committed to a trustworthy shopping experience with convenient Cash on Delivery across all governorates of Egypt."}
            </p>

            <p className="pt-6 font-display text-2xl text-forest-900">
              {language === "ar"
                ? "عسل جاد — من منحلنا لبيتك"
                : "Gad Honey — From Our Apiary to Your Home"}
            </p>
          </div>
        </div>

        <div className="mt-8 sm:mt-12 grid grid-cols-3 gap-3 sm:gap-4">
          {["01", "03", "05"].map((number) => (
            <img
              key={number}
              src={`story-apiary/apiary-${number}.jpeg`}
              alt={language === "ar" ? "لقطة من منحل عسل جاد" : "A glimpse from Gad Honey apiary"}
              className="w-full aspect-[4/5] object-cover rounded-xl sm:rounded-2xl border border-[#E8A317]/40 shadow-sm"
              loading="lazy"
            />
          ))}
        </div>
      </section>
    </main>
  );
}
