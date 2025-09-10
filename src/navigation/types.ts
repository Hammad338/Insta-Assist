// src/navigation/types.ts

export type CategoryId =
  | "elderly_care"
  | "helping_pregnant"
  | "coach"
  | "clean_household"
  | "babysitter"
  | "pet_keeper"
  | "kitchen_helper"
  | "pick_packet"
  | "buy_medication";

export type RootStackParamList = {
  Dashboard: undefined;
  ServiceHelper: undefined;
  HelperForm: { categoryId?: CategoryId } | undefined;
  

  // keep any other screens you already have:
  Welcome: undefined;
  Login: undefined;
  Signup: undefined;
  Account: undefined;
  MyOffers: undefined;
  MyRequests: undefined;
  UserForm: undefined;
};
