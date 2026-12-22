import React, { useState, useMemo } from "react";

interface LanguageContextValue {
  language: string;
  setLanguage: (language: string) => void;
}

export const LanguageContext = React.createContext<LanguageContextValue>({
  language: "ar",
  setLanguage: () => {},
});

interface LanguageContextProviderProps {
  children: React.ReactNode;
}

export const LanguageContextProvider: React.FC<
  LanguageContextProviderProps
> = ({ children }) => {
  const [language, setLanguageState] = useState(() =>
    localStorage.getItem("gadHoneyLanguage") === "en" ? "en" : "ar"
  );
  const setLanguage = (nextLanguage: string) => {
    const normalizedLanguage = nextLanguage === "en" ? "en" : "ar";
    localStorage.setItem("gadHoneyLanguage", normalizedLanguage);
    setLanguageState(normalizedLanguage);
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
    }),
    [language]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const LanguageContextConsumer = LanguageContext.Consumer;
