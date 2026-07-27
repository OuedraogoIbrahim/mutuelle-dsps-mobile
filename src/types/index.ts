// Types d'authentification
export interface LoginCredentials {
  nom: string;
  prenom: string;
  matricule: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  expiresAt: string;
  adherent: User;
}

export interface User {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  profession: string;
  adresse: string;
  ville: string;
  statut: "ACTIF" | "INACTIF" | "SUSPENDU";
  dateAdhesion: string;
  photoUrl?: string;
  mutuelleId?: string;
  mutuelleName?: string;
}

// Types pour les bénéficiaires
export type BeneficiaiireType = "ADHERENT" | "PERSONNE_A_CHARGE";

export interface Beneficiaire {
  id: string;
  type: BeneficiaiireType;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: string;
  dateNaissance: string;
  email: string;
  telephone: string;
  statut: string;
  photoUrl?: string;
  localiteNom: string;
  lieuNaissance?: string;
  estAJourCotisation: boolean;
  profession?: string;
  adresse?: string;
  ville?: string;
  lienParente?: string;
  situationMatrimoniale?: string;
  fonction?: string;
}

// Types pour l'historique de cotisation
export interface HistoriqueCotisation {
  id: string;
  type: BeneficiaiireType;
  nom: string;
  prenom: string;
  annee: number;
  montantCotisation: number;
  montantPaye: number;
  datePaiement: string;
  dateDebutSoins: string;
  statut: "PAYEE" | "EN_ATTENTE" | "EN_RETARD";
  methodePaiement?: string;
  createdAt: string;
  estStandard: boolean;
  packNom: string;
}

// Types pour les localités
export interface Localite {
  id: string;
  nom: string;
}

// Types pour les packs
export interface Pack {
  id: string;
  libelle: string;
  description: string;
  prix: number;
}

// Types pour les erreurs
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  count?: number;
}
