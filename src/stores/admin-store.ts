import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type AdminState = {
  token: string | null;
  setToken: (token: string | null) => void;
};

/** The login token lasts for this browser tab only. The master code is never stored. */
export const useAdminStore = create<AdminState>()(
  persist((set) => ({ token: null, setToken: (token) => set({ token }) }), {
    name: "sonicmint-admin",
    storage: createJSONStorage(() => sessionStorage),
    skipHydration: true,
  }),
);
