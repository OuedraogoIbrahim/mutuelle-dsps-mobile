import axios, { AxiosError, AxiosInstance } from "axios";
import { writeAsStringAsync, deleteAsync, cacheDirectory } from "expo-file-system/legacy";
import Config from "../constants/config";
import { storage } from "../utils/storage";

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: `${Config.API_URL}/api/v1`,
      timeout: Config.API_TIMEOUT,
    });

    // Intercepteur pour ajouter le token et adherentId
    this.api.interceptors.request.use(
      async (config) => {
        const token = await storage.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // Ajouter Content-Type pour les requêtes non-FormData (en vérifiant l'existence de la méthode append pour FormData)
        const isFormData = config.data && (config.data instanceof FormData || typeof config.data.append === "function");
        if (!isFormData) {
          config.headers["Content-Type"] = "application/json";
        }

        // Ajouter adherentId en query param pour toutes les requêtes sauf login
        const isLoginRequest = config.url?.includes("/auth/adherent/login");
        if (!isLoginRequest) {
          const adherentId = await storage.getAdherentId();
          if (adherentId) {
            // Ajouter en query param
            const separator = config.url?.includes("?") ? "&" : "?";
            config.url = `${config.url}${separator}adherentId=${adherentId}`;
          }
        }

        return config;
      },
      (error) => Promise.reject(error),
    );

    // Intercepteur pour gérer les erreurs
    this.api.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expiré, nettoyer le stockage
          try {
            await storage.clearAll();
          } catch (e) {
            // Error clearing storage
          }
        }
        return Promise.reject(error);
      },
    );
  }

  // Authentification
  /**
   * Connexion adhérent (sans mot de passe)
   * POST /auth/adherent/login
   */
  async login(nom: string, prenom: string, matricule: string) {
    try {
      const result = await this.api.post("/auth/adherent/login", {
        nom,
        prenom,
        matricule,
      });
      return result;
    } catch (error: any) {
      throw error;
    }
  }

  async register(data: any) {
    return this.api.post("/auth/register", data);
  }

  async logout() {
    return this.api.post("/auth/logout");
  }

  // === BÉNÉFICIAIRES ===

  /**
   * Récupérer la liste de tous les bénéficiaires
   * GET /mobile/beneficiaires
   */
  async getBeneficiaires() {
    try {
      const result = await this.api.get("/mobile/beneficiaires");
      return result;
    } catch (error: any) {
      throw error;
    }
  }

  /**
   * Créer une personne à charge
   * POST /mobile/beneficiaires
   * Utilise FormData et fetch pour forcer le Content-Type 'application/json' du DTO
   * en écrivant le JSON dans un fichier temporaire avant de l'envoyer.
   */
  async createPersonneACharge({ photoUri, data }: { photoUri: string; data: Record<string, string> }) {
    const token = await storage.getAuthToken();
    const adherentId = await storage.getAdherentId();
    const url = `${Config.API_URL}/api/v1/mobile/beneficiaires?adherentId=${adherentId}`;

    // Écrire les données JSON dans un fichier temporaire pour forcer le Content-Type 'application/json' sur cette partie
    const jsonFilePath = `${cacheDirectory}data.json`;
    await writeAsStringAsync(jsonFilePath, JSON.stringify(data));

    try {
      const formData = new FormData();

      // Ajouter la photo
      formData.append("photo", {
        uri: photoUri,
        name: "photo.jpg",
        type: "image/jpeg",
      } as any);

      // Ajouter les données DTO sous forme de fichier JSON
      formData.append("data", {
        uri: jsonFilePath,
        name: "data.json",
        type: "application/json",
      } as any);

      const response = await fetch(url, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const responseText = await response.text();

      if (response.status < 200 || response.status >= 300) {
        let errorData: any = {};
        try {
          errorData = JSON.parse(responseText);
        } catch {
          /* pas JSON */
        }
        const err: any = new Error(errorData?.message ?? `Erreur ${response.status}`);
        err.response = { status: response.status, data: errorData, rawText: responseText };
        throw err;
      }

      let responseData = null;
      try {
        responseData = JSON.parse(responseText);
      } catch {
        /* pas JSON */
      }
      return { status: response.status, data: responseData };
    } finally {
      // Supprimer le fichier temporaire
      try {
        await deleteAsync(jsonFilePath, { idempotent: true });
      } catch {
        /* Suppression silencieuse du fichier temporaire */
      }
    }
  }

  /**
   * Supprimer une personne à charge
   * DELETE /mobile/beneficiaires/{personneAChargeId}
   */
  async deletePersonneACharge(personneAChargeId: string) {
    return this.api.delete(`/mobile/beneficiaires/${personneAChargeId}`);
  }

  // === HISTORIQUE ===

  /**
   * Récupérer l'historique des cotisations
   * GET /mobile/beneficiaires/historique
   */
  async getHistoriqueCotisations() {
    return this.api.get("/mobile/beneficiaires/historique");
  }

  // === PACKS (pour les formulaires) ===

  /**
   * Récupérer la liste des packs
   * GET /mobile/packs
   */
  async getPacks() {
    return this.api.get("/mobile/packs");
  }

  // === LOCALITÉS (pour les formulaires) ===

  /**
   * Récupérer la liste des localités
   * GET /mobile/localites
   */
  async getLocalites() {
    return this.api.get("/mobile/localites");
  }
}

export const apiService = new ApiService();
