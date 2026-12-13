"use client";

import { createContext, useContext, useState } from "react";
import {
  DEFAULT_ORACLE_LOCALE,
  ORACLE_DICTIONARY,
  type OracleDictionary,
  type OracleLocale,
} from "@/lib/i18n/dictionary";

interface LanguageContextValue {
  locale: OracleLocale;
  setLocale: (locale: OracleLocale) => void;
  t: OracleDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_ORACLE_LOCALE,
  setLocale: () => {},
  t: ORACLE_DICTIONARY[DEFAULT_ORACLE_LOCALE],
});

export function LanguageProvider({
  children,
  defaultLocale = DEFAULT_ORACLE_LOCALE,
}: {
  children: React.ReactNode;
  defaultLocale?: OracleLocale;
}) {
  const [locale, setLocale] = useState<OracleLocale>(defaultLocale);

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        t: ORACLE_DICTIONARY[locale],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useOracleTranslation() {
  return useContext(LanguageContext);
}
