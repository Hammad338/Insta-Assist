import React from "react";
import { I18nProvider } from "./src/i18n/LangProvider";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <I18nProvider>
      <RootNavigator />
    </I18nProvider>
  );
}
