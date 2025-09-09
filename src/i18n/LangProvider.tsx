import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { dictionaries } from "./translations";
import type { Lang } from "./translations";

type I18nCtx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Translate by key (supports dot-paths like "categories.clean_household") */
  t: (key: string) => string;
  /** Raw dictionary (use sparingly) */
  dict: typeof dictionaries[Lang extends never ? never : "en"];
};

const I18nContext = createContext<I18nCtx | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Lang>("en");

  // load saved language once
  useEffect(() => {
    AsyncStorage.getItem("@lang").then((v) => {
      if (v === "en" || v === "de") setLangState(v);
    });
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem("@lang", l).catch(() => {});
  }, []);

  const dict = dictionaries[lang];

  const getByPath = useCallback((obj: any, path: string) => {
    return path.split(".").reduce<any>((acc, part) => {
      if (acc && typeof acc === "object") return acc[part];
      return undefined;
    }, obj);
  }, []);

  const t = useCallback(
    (key: string) => {
      const v = getByPath(dict, key);
      return typeof v === "string" ? v : key;
    },
    [dict, getByPath]
  );

  const value = useMemo(() => ({ lang, setLang, t, dict }), [lang, t, dict]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
