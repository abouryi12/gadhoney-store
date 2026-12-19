import React, { useContext } from "react";
import { LanguageContext } from "../components/LanguageContext";
import ImageCarousel from "src/components/ImageCarousel";

export default function Gallery() {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };

  return (
    <div className="py-14 sm:py-20 bg-[#FBF1D9]">
      <div className="page-shell text-center mb-12">
        <span className="inline-block text-xs font-bold text-[#6B1B2A] bg-[#FFFDF7] border border-[#E8A317]/60 px-3.5 py-1 rounded-full mb-3">
          {language === "ar" ? "صور من المنحل" : "From the apiary"}
        </span>
        <h1 className="section-heading">
          {language === "ar" ? "المعرض" : "Gallery"}
        </h1>
        <p className="mt-4 text-[#6B1B2A] font-semibold text-base sm:text-lg max-w-xl mx-auto">
          {language === "ar"
            ? "ألقِ نظرة على الحياة اليومية في المنحل والعمل وسط الطبيعة."
            : "A glimpse into daily life at the apiary and work among nature."}
        </p>
      </div>
      <div className="page-shell gallery-frame">
        <div className="bg-[#FFFDF7] border border-[#E8A317]/50 rounded-3xl p-3 sm:p-4 shadow-sm">
          <ImageCarousel />
        </div>
      </div>
    </div>
  );
}
