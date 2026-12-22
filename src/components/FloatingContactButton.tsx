import React, { useContext, useEffect, useState } from "react";
import { LanguageContext } from "./LanguageContext";
import {
  DEFAULT_CONTACT_SETTINGS,
  fetchStoreSettings,
  resolveFacebookUrl,
  StoreContactSettings,
} from "../api/storeApi";

export default function FloatingContactButton() {
  const { language } = useContext(LanguageContext);
  const isAr = language === "ar";
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<StoreContactSettings>(
    DEFAULT_CONTACT_SETTINGS
  );
  const [waHint, setWaHint] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchStoreSettings().then((s) => {
      if (mounted) setSettings(s);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const cleanWaDigits = settings.whatsappNumber.replace(/[^\d]/g, "");
  const facebookHref =
    resolveFacebookUrl(settings.facebookUrl) ||
    DEFAULT_CONTACT_SETTINGS.facebookUrl;

  return (
    <div className="fixed bottom-3 end-3 sm:bottom-5 sm:end-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="bg-[#FFFDF7] border-2 border-[#E8A317] rounded-2xl shadow-2xl p-3 w-64 space-y-2 transition-all duration-150">
          <p className="text-xs font-extrabold text-[#1F4D2B] px-2 pt-0.5">
            {isAr ? "تواصل معنا عبر" : "Contact us via"}
          </p>

          {cleanWaDigits ? (
            <a
              href={`https://wa.me/${cleanWaDigits}`}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white border border-[#E8A317]/40 text-sm font-bold text-[#1F4D2B] hover:bg-[#EEF5F0] transition-colors shadow-sm"
            >
              <span className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <i className="fab fa-whatsapp text-base"></i>
              </span>
              <span className="text-[#1F4D2B]">{isAr ? "واتساب" : "WhatsApp"}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setWaHint((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E8A317]/40 hover:bg-[#FBF1D9] text-sm font-bold text-[#1F4D2B] transition-colors shadow-sm"
            >
              <span className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                  <i className="fab fa-whatsapp text-base"></i>
                </span>
                <span className="text-[#1F4D2B]">{isAr ? "واتساب" : "WhatsApp"}</span>
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FBF1D9] border border-[#E8A317] text-[#6B1B2A]">
                {isAr ? "قريباً" : "Soon"}
              </span>
            </button>
          )}
          {waHint && !cleanWaDigits && (
            <p className="text-xs font-bold text-[#6B1B2A] px-2">
              {isAr
                ? "لم يتم إضافة رقم واتساب حالياً، يمكنك مراسلتنا عبر ماسنجر."
                : "WhatsApp number is not added yet. Message us on Messenger."}
            </p>
          )}

          <a
            href={facebookHref}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white border border-[#E8A317]/40 text-sm font-bold text-[#1F4D2B] hover:bg-[#FBF1D9] hover:text-[#6B1B2A] transition-colors shadow-sm"
          >
            <span className="w-8 h-8 rounded-full bg-[#0084FF] text-white flex items-center justify-center shrink-0">
              <i className="fab fa-facebook-messenger text-base"></i>
            </span>
            <span className="text-[#1F4D2B]">{isAr ? "ماسنجر" : "Messenger"}</span>
          </a>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          setWaHint(false);
          setOpen((prev) => !prev);
        }}
        aria-label={isAr ? "تواصل معنا" : "Contact us"}
        className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#6B1B2A] hover:bg-[#1F4D2B] text-[#FBF1D9] border-2 border-[#E8A317] shadow-lg shadow-[#6B1B2A]/25 flex items-center justify-center transition-transform duration-300 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A317] focus-visible:ring-offset-2"
      >
        <i className={`fas ${open ? "fa-times" : "fa-comment-dots"} text-lg sm:text-xl`}></i>
      </button>
    </div>
  );
}
