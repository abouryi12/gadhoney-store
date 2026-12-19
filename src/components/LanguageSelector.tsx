import React, { useContext } from "react";
import { LanguageContext } from "./LanguageContext";

interface LanguageSelectorProps {
  setLanguage: (language: string) => void;
  hoverClass: string;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  setLanguage,
  hoverClass,
}) => {
  const { language } = useContext(LanguageContext);

  return (
    <div className={`inline-flex rounded-lg border border-[#E8A317]/50 overflow-hidden bg-[#FFFDF7] p-0.5 ${hoverClass}`}>
      <button
        onClick={() => setLanguage("ar")}
        className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors duration-200
          ${
            language === "ar"
              ? "bg-[#1F4D2B] text-[#FBF1D9] shadow-sm"
              : "bg-transparent text-[#6B1B2A] hover:bg-[#FBF1D9]"
          }`}
        aria-pressed={language === "ar"}
      >
        AR
      </button>
      <button
        onClick={() => setLanguage("en")}
        className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors duration-200
          ${
            language === "en"
              ? "bg-[#1F4D2B] text-[#FBF1D9] shadow-sm"
              : "bg-transparent text-[#6B1B2A] hover:bg-[#FBF1D9]"
          }`}
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );
};

export default LanguageSelector;
