import * as SecureStore from "expo-secure-store";

const STORAGE_KEYS = {
  AUTH_TOKEN: "auth_token",
  USER: "user",
  TOKEN_EXPIRES_AT: "token_expires_at",
  ADHERENT_ID: "adherent_id",
  ONBOARDING_COMPLETED: "onboarding_completed",
};

export const storage = {
  // Auth Token
  async setAuthToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
      // Error storing token
    }
  },

  async getAuthToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      return null;
    }
  },

  async removeAuthToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      // Error removing token
    }
  },

  // Token expiration date
  async setTokenExpiresAt(expiresAt: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN_EXPIRES_AT, expiresAt);
    } catch (error) {
      // Error storing expiration date
    }
  },

  async getTokenExpiresAt(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN_EXPIRES_AT);
    } catch (error) {
      return null;
    }
  },

  async removeTokenExpiresAt(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN_EXPIRES_AT);
    } catch (error) {
      // Error removing expiration date
    }
  },

  // Adherent ID
  async setAdherentId(adherentId: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.ADHERENT_ID, adherentId);
    } catch (error) {
      // Error storing adherent ID
    }
  },

  async getAdherentId(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.ADHERENT_ID);
    } catch (error) {
      return null;
    }
  },

  async removeAdherentId(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.ADHERENT_ID);
    } catch (error) {
      // Error removing adherent ID
    }
  },

  // User
  async setUser(user: any): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.USER, JSON.stringify(user));
    } catch (error) {
      // Error storing user
    }
  },

  async getUser(): Promise<any | null> {
    try {
      const user = await SecureStore.getItemAsync(STORAGE_KEYS.USER);
      return user ? JSON.parse(user) : null;
    } catch (error) {
      return null;
    }
  },

  async removeUser(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER);
    } catch (error) {
      // Error removing user
    }
  },

  // Onboarding
  async setOnboardingCompleted(completed: boolean): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.ONBOARDING_COMPLETED, completed ? "true" : "false");
    } catch (error) {
      // Error storing onboarding
    }
  },

  async getOnboardingCompleted(): Promise<boolean> {
    try {
      const val = await SecureStore.getItemAsync(STORAGE_KEYS.ONBOARDING_COMPLETED);
      return val === "true";
    } catch (error) {
      return false;
    }
  },

  // Clear all
  async clearAll(): Promise<void> {
    try {
      const keysToClear = [
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.USER,
        STORAGE_KEYS.TOKEN_EXPIRES_AT,
        STORAGE_KEYS.ADHERENT_ID,
      ];
      for (const key of keysToClear) {
        await SecureStore.deleteItemAsync(key);
      }
    } catch {
      // Erreur silencieuse lors du nettoyage du stockage
    }
  },
};
