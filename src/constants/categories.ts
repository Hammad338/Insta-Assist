// src/constants/categories.ts
import type { CategoryId } from "../navigation/types";

export type Category = { id: CategoryId; i18nKey: string };

export const CATEGORIES: Category[] = [
  { id: "elderly_care",       i18nKey: "categories.elderly_care" },
  { id: "helping_pregnant",   i18nKey: "categories.helping_pregnant" },
  { id: "coach",              i18nKey: "categories.coach" },
  { id: "clean_household",    i18nKey: "categories.clean_household" },
  { id: "babysitter",         i18nKey: "categories.babysitter" },
  { id: "pet_keeper",         i18nKey: "categories.pet_keeper" },
  { id: "kitchen_helper",     i18nKey: "categories.kitchen_helper" },
  { id: "pick_packet",        i18nKey: "categories.pick_packet" },
  { id: "buy_medication",     i18nKey: "categories.buy_medication" },
];
