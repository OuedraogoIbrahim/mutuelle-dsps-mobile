import Config from "@/src/constants/config";
import { apiService } from "@/src/services/api";
import { Beneficiaire } from "@/src/types";
import { 
  ArrowLeft, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  UserCheck, 
  Heart, 
  KeyRound, 
  User, 
  Calendar, 
  Briefcase, 
  Phone, 
  Mail, 
  MapPin, 
  Award, 
  Activity, 
  Smile,
  ShieldCheck,
  GitBranch
} from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
  Shadows,
} from "@/src/constants/theme";

type RouteParams = {
  data?: string;
};

export default function BeneficiaireDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<RouteParams>();
  const [isDeleting, setIsDeleting] = useState(false);

  let beneficiaire: Beneficiaire | null = null;

  try {
    if (params.data) {
      beneficiaire = JSON.parse(params.data);
    }
  } catch {
    // Données invalides, beneficiaire sera null
  }

  const handleDelete = async () => {
    if (!beneficiaire) return;

    Alert.alert(
      "Supprimer la personne à charge",
      `Êtes-vous sûr de vouloir supprimer ${beneficiaire.prenom} ${beneficiaire.nom} ?`,
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              setIsDeleting(true);
              await apiService.deletePersonneACharge(beneficiaire.id);
              Alert.alert("Succès", "La personne à charge a été supprimée");
              router.back();
            } catch (error: any) {
              Alert.alert(
                "Erreur",
                "Impossible de supprimer la personne à charge",
              );
            } finally {
              setIsDeleting(false);
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  if (!beneficiaire) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={Colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Fiche Membre</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.errorText}>Données non disponibles</Text>
        </View>
      </View>
    );
  }

  const isPaid = beneficiaire.estAJourCotisation;
  const photoUrl = beneficiaire.photoUrl
    ? `${Config.API_URL}/${beneficiaire.photoUrl.replace(/^\//, "")}`
    : null;

  return (
    <View style={styles.container}>
      {/* Header Soft UI */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fiche Membre</Text>
        {beneficiaire.type === "PERSONNE_A_CHARGE" ? (
          <TouchableOpacity 
            onPress={handleDelete} 
            disabled={isDeleting}
            style={[styles.headerTrashButton, isDeleting && { opacity: 0.5 }]}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color={Colors.error} />
            ) : (
              <Trash2 size={20} color={Colors.error} />
            )}
          </TouchableOpacity>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xxl }}
      >
        {/* Section Profil */}
        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            <View 
              style={[
                styles.avatarRing, 
                { borderColor: isPaid ? Colors.success : Colors.error }
              ]}
            >
              {photoUrl ? (
                <Image source={{ uri: photoUrl }} style={styles.photo} />
              ) : (
                <View style={[styles.photo, styles.photoPlaceholder]}>
                  <User size={50} color="#BDC3C7" />
                </View>
              )}
            </View>
            <View 
              style={[
                styles.statusIconBadge, 
                { backgroundColor: isPaid ? Colors.success : Colors.error }
              ]}
            >
              {isPaid ? (
                <CheckCircle2 size={16} color={Colors.white} />
              ) : (
                <AlertTriangle size={16} color={Colors.white} />
              )}
            </View>
          </View>

          <Text style={styles.name}>
            {beneficiaire.prenom} {beneficiaire.nom}
          </Text>

          {/* Badges de Statut */}
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.typeBadge,
                beneficiaire.type === "ADHERENT"
                  ? styles.typeAdherentBadge
                  : styles.typeChargeBadge,
              ]}
            >
              {beneficiaire.type === "ADHERENT" ? (
                <UserCheck size={12} color="#00B8E6" style={{ marginRight: 4 }} />
              ) : (
                <Heart size={12} color="#C2185B" style={{ marginRight: 4 }} />
              )}
              <Text
                style={[
                  styles.typeBadgeText,
                  beneficiaire.type === "ADHERENT"
                    ? styles.typeAdherentText
                    : styles.typeChargeText,
                ]}
              >
                {beneficiaire.type === "ADHERENT" ? "Adhérent Principal" : "Personne à Charge"}
              </Text>
            </View>

            <View style={[styles.statusBadge, isPaid ? styles.statusBadgePaid : styles.statusBadgeDebt]}>
              <Text style={[styles.statusBadgeText, isPaid ? styles.statusTextPaid : styles.statusTextDebt]}>
                {isPaid ? "Cotisation à jour" : "Cotisation en retard"}
              </Text>
            </View>
          </View>
        </View>

        {/* Carte 1 : Informations Générales */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeader}>
            <ShieldCheck size={20} color={Colors.primary} style={{ marginRight: Spacing.sm }} />
            <Text style={styles.sectionTitle}>Informations générales</Text>
          </View>

          <DetailRow 
            icon={<KeyRound size={16} color={Colors.primary} />} 
            label="Matricule" 
            value={beneficiaire.matricule} 
          />
          {beneficiaire.sexe && (
            <DetailRow 
              icon={<User size={16} color={Colors.primary} />} 
              label="Genre / Sexe" 
              value={beneficiaire.sexe === "M" ? "Masculin (Homme)" : beneficiaire.sexe === "F" ? "Féminin (Femme)" : beneficiaire.sexe} 
            />
          )}
          {beneficiaire.dateNaissance && (
            <DetailRow 
              icon={<Calendar size={16} color={Colors.primary} />} 
              label="Date de naissance" 
              value={beneficiaire.dateNaissance} 
            />
          )}
          {beneficiaire.profession && (
            <DetailRow 
              icon={<Briefcase size={16} color={Colors.primary} />} 
              label="Profession / Métier" 
              value={beneficiaire.profession} 
            />
          )}
        </View>

        {/* Carte 2 : Contact & Localisation */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeader}>
            <MapPin size={20} color={Colors.primary} style={{ marginRight: Spacing.sm }} />
            <Text style={styles.sectionTitle}>Contact & Adresse</Text>
          </View>

          <DetailRow 
            icon={<Phone size={16} color={Colors.primary} />} 
            label="Numéro de téléphone" 
            value={beneficiaire.telephone || "Non renseigné"} 
          />
          <DetailRow 
            icon={<Mail size={16} color={Colors.primary} />} 
            label="Adresse e-mail" 
            value={beneficiaire.email || "Non renseignée"} 
          />
          {beneficiaire.adresse && (
            <DetailRow 
              icon={<MapPin size={16} color={Colors.primary} />} 
              label="Adresse physique" 
              value={beneficiaire.adresse} 
            />
          )}
          {(beneficiaire.ville || beneficiaire.localiteNom) && (
            <DetailRow 
              icon={<MapPin size={16} color={Colors.primary} />} 
              label="Ville / Localité" 
              value={[beneficiaire.ville, beneficiaire.localiteNom].filter(Boolean).join(" - ")} 
            />
          )}
        </View>

        {/* Carte 3 : Statut & Liens */}
        <View style={styles.detailsCard}>
          <View style={styles.cardHeader}>
            <Award size={20} color={Colors.primary} style={{ marginRight: Spacing.sm }} />
            <Text style={styles.sectionTitle}>Statut de membre</Text>
          </View>

          <DetailRow 
            icon={<Activity size={16} color={Colors.primary} />} 
            label="Statut d'activité" 
            value={beneficiaire.statut || "ACTIF"} 
          />
          {beneficiaire.lienParente && (
            <DetailRow 
              icon={<GitBranch size={16} color={Colors.primary} />} 
              label="Lien de parenté avec l'adhérent" 
              value={beneficiaire.lienParente} 
            />
          )}
          {beneficiaire.situationMatrimoniale && (
            <DetailRow 
              icon={<Smile size={16} color={Colors.primary} />} 
              label="Situation matrimoniale" 
              value={beneficiaire.situationMatrimoniale} 
            />
          )}
        </View>

        {/* Delete Button (Pour personne à charge seulement) */}
        {beneficiaire?.type === "PERSONNE_A_CHARGE" && (
          <TouchableOpacity
            style={[
              styles.deleteButtonContainer,
              isDeleting && { opacity: 0.6 },
            ]}
            onPress={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <>
                <Trash2 size={18} color={Colors.white} style={{ marginRight: Spacing.sm }} />
                <Text style={styles.deleteButtonText}>Supprimer cette personne à charge</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

interface DetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailRow({ icon, label, value }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIconContainer}>{icon}</View>
      <View style={styles.detailTextContainer}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Shadows.small,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.text,
  },
  headerTrashButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFEBEE",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(211, 47, 47, 0.2)",
  },
  content: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: Typography.body.fontSize,
    color: Colors.textSecondary,
  },
  // Profil Section
  profileSection: {
    alignItems: "center",
    paddingVertical: Spacing.xxl,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadows.small,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: Spacing.md,
  },
  avatarRing: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 4,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.white,
    ...Shadows.medium,
  },
  photo: {
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  photoPlaceholder: {
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  statusIconBadge: {
    position: "absolute",
    right: 4,
    bottom: 4,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.small,
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: Spacing.sm,
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
  badgesRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    paddingHorizontal: Spacing.lg,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  typeAdherentBadge: {
    backgroundColor: "#E0F7FF",
  },
  typeChargeBadge: {
    backgroundColor: "#FCE4EC",
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  typeAdherentText: {
    color: "#00B8E6",
  },
  typeChargeText: {
    color: "#C2185B",
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.md,
  },
  statusBadgePaid: {
    backgroundColor: "rgba(76, 175, 80, 0.12)",
  },
  statusBadgeDebt: {
    backgroundColor: "rgba(211, 47, 47, 0.12)",
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  statusTextPaid: {
    color: "#4CAF50",
  },
  statusTextDebt: {
    color: "#D32F2F",
  },
  // Cards layout
  detailsCard: {
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.xs,
    backgroundColor: Colors.white,
    borderRadius: 20, // Bords très arrondis
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
    paddingBottom: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(236, 240, 245, 0.6)",
  },
  detailIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0, 184, 230, 0.08)", // Fond cyan ultra-léger pour icône
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: "700",
  },
  // Delete Button
  deleteButtonContainer: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.xl, // 20
    paddingVertical: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...Shadows.medium,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.white,
  },
});
