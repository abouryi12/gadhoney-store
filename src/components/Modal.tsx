import React, { useContext } from "react";
import { LanguageContext } from "./LanguageContext";

interface ModalProps {
  onAccept: () => void;
  onReject: () => void;
}

function Modal({ onAccept, onReject }: ModalProps) {
  const { language } = useContext(LanguageContext) as {
    language: string;
    setLanguage: (language: string) => void;
  };
  return (
    <div className="fixed z-50 inset-x-0 bottom-0 p-4 sm:p-5 bg-[#FBF1D9]/95 backdrop-blur-md border-t-2 border-[#E8A317]/50 shadow-[0_-8px_30px_rgba(31,77,43,0.12)]">
      <div className="page-shell flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="max-w-3xl">
          <h3 className="font-display text-base font-bold text-[#1F4D2B]">
            {language === "ar" ? "نستخدم ملفات تعريف الارتباط" : "We use cookies"}
          </h3>
          <p className="text-xs sm:text-sm text-[#1F4D2B]/80 mt-1 leading-relaxed">
            {language === "ar"
              ? "نستخدم ملفات تعريف الارتباط لحفظ محتويات سلة التسوق لاستخدامها لاحقاً. بموافقتك، تسمح لنا بتخزين هذه المعلومات في متصفحك."
              : "We use cookies to save your cart contents for later use. By accepting, you allow us to store this information in your browser."}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            className="btn-emerald text-xs px-5 py-2.5"
            onClick={onAccept}
          >
            {language === "ar" ? "موافق" : "I Accept"}
          </button>
          <button
            type="button"
            className="btn-secondary text-xs px-5 py-2.5"
            onClick={onReject}
          >
            {language === "ar" ? "رفض" : "I Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Modal;
