import { create } from "zustand";
import { getCurrentUser,logoutUser,} from "@/services/authService";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true,

  checkAuth: async () => {
    try {
      const user = await getCurrentUser();

      set({
        user,
        isAuthenticated: true,
        loading: false,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
      });
    }
  },

 logout: async () => {
  try {
    await logoutUser();

    set({
      user: null,
      isAuthenticated: false,
      loading: false,
    });
  } catch (error) {
    console.error(error);
  }
},
}));