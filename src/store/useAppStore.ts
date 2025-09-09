import { create } from "zustand";

export type UserForm = {
  name: string;
  what: string;
  address: string;
  when: string;    // ISO string
  phone: string;
};

export type HelperForm = {
  name: string;
  service: string;
  address: string;
  phone: string;
  when: string;    // ISO string
  ack: boolean;
  idFrontUri?: string;
  idBackUri?: string;
};

type AppState = {
  selectedCategory?: string;
  setSelectedCategory: (c?: string) => void;

  userForm: UserForm;
  updateUserForm: (patch: Partial<UserForm>) => void;
  resetUserForm: () => void;

  helperForm: HelperForm;
  updateHelperForm: (patch: Partial<HelperForm>) => void;
  resetHelperForm: () => void;
};

const initialUserForm: UserForm = {
  name: "",
  what: "",
  address: "",
  when: "",
  phone: "",
};

const initialHelperForm: HelperForm = {
  name: "",
  service: "",
  address: "",
  phone: "",
  when: "",
  ack: false,
  idFrontUri: undefined,
  idBackUri: undefined,
};

export const useAppStore = create<AppState>((set) => ({
  selectedCategory: undefined,
  setSelectedCategory: (c) => set({ selectedCategory: c }),

  userForm: initialUserForm,
  updateUserForm: (patch) =>
    set((s) => ({ userForm: { ...s.userForm, ...patch } })),
  resetUserForm: () => set({ userForm: initialUserForm }),

  helperForm: initialHelperForm,
  updateHelperForm: (patch) =>
    set((s) => ({ helperForm: { ...s.helperForm, ...patch } })),
  resetHelperForm: () => set({ helperForm: initialHelperForm }),
}));
