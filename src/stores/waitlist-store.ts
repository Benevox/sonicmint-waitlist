import { create } from "zustand";

type WaitlistState = {
  email: string;
  setEmail: (email: string) => void;
  reset: () => void;
};

export const useWaitlistStore = create<WaitlistState>()((set) => ({
  email: "",
  setEmail: (email) => set({ email }),
  reset: () => set({ email: "" }),
}));
