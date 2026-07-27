import { EmptyState } from "@/src/components/EmptyState";
import { ErrorMessage } from "@/src/components/ErrorMessage";
import { useAuth } from "@/src/contexts/AuthContext";
import { apiService } from "@/src/services/api";
import { Beneficiaire } from "@/src/types";
import Config from "@/src/constants/config";
import { 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  UserCheck, 
  Heart, 
  Hash, 
  MapPin, 
  ChevronRight, 
  Search, 
  X, 
  LogOut,
  HelpCircle,
  User
} from "lucide-react-native";
import { router, useFocusEffect } from "expo-router";
import { setLogoutCallback } from "@/app/(tabs)/_layout";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
  Image,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
  Shadows,
} from "@/src/constants/theme";

export default function BeneficiairesScreen() {
  const { logout } = useAuth();
  const [beneficiaires, setBeneficiaires] = useState<Beneficiaire[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useFocusEffect(
    React.useCallback(() => {
      loadBeneficiaires();
      // Enregistrer le callback de logout
      setLogoutCallback(() => setShowLogoutModal(true));
    }, [])
  );

  const loadBeneficiaires = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiService.getBeneficiaires();
      const beneficiairesData = Array.isArray(response)
        ? response
        : response?.data || [];

      setBeneficiaires(beneficiairesData);
    } catch (error) {
      setError("Impossible de charger les bénéficiaires. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/(auth)/login");
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    await handleLogout();
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadBeneficiaires();
    setIsRefreshing(false);
  };

  // Liste filtrée par recherche
  const filteredBeneficiaires = beneficiaires.filter((item) => {
    const fullName = `${item.prenom} ${item.nom}`.toLowerCase();
    const matricule = item.matricule.toLowerCase();
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || matricule.includes(query);
  });

  const renderHeader = () => {
    const totalCount = beneficiaires.length;
    const activeCount = beneficiaires.filter((b) => b.estAJourCotisation).length;
    const unpaidCount = totalCount - activeCount;

    return (
      <View style={styles.headerComponentContainer}>
        {/* Tableau de Bord (Dashboard) - Blocs Visuels Colorés */}
        <View style={styles.dashboardRow}>
          <View style={[styles.dashboardCard, { backgroundColor: "#E0F7FF" }]}>
            <View style={[styles.iconContainer, { backgroundColor: "rgba(0, 184, 230, 0.15)" }]}>
              <Users size={20} color="#00B8E6" />
            </View>
            <View style={styles.dashboardTextContainer}>
              <Text style={[styles.dashboardValue, { color: "#0096C7" }]}>{totalCount}</Text>
              <Text style={styles.dashboardLabel}>Membres</Text>
            </View>
          </View>

          <View style={[styles.dashboardCard, { backgroundColor: "#E8F5E9" }]}>
            <View style={[styles.iconContainer, { backgroundColor: "rgba(76, 175, 80, 0.15)" }]}>
              <CheckCircle2 size={20} color="#4CAF50" />
            </View>
            <View style={styles.dashboardTextContainer}>
              <Text style={[styles.dashboardValue, { color: "#2E7D32" }]}>{activeCount}</Text>
              <Text style={styles.dashboardLabel}>À jour</Text>
            </View>
          </View>

          <View style={[styles.dashboardCard, { backgroundColor: "#FFEBEE" }]}>
            <View style={[styles.iconContainer, { backgroundColor: "rgba(211, 47, 47, 0.15)" }]}>
              <AlertTriangle size={20} color="#D32F2F" />
            </View>
            <View style={styles.dashboardTextContainer}>
              <Text style={[styles.dashboardValue, { color: "#C62828" }]}>{unpaidCount}</Text>
              <Text style={styles.dashboardLabel}>Non à jour</Text>
            </View>
          </View>
        </View>

        {/* Barre de Recherche */}
        <View style={styles.searchBarContainer}>
          <Search size={18} color="#7F8C8D" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un membre..."
            placeholderTextColor="#7F8C8D"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")} style={styles.clearButton}>
              <X size={16} color="#7F8C8D" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderEmptyComponent = () => {
    if (!error) {
      if (searchQuery.length > 0) {
        return (
          <View style={styles.emptyContainer}>
            <Users size={64} color="#CCCCCC" style={{ marginBottom: Spacing.md, opacity: 0.5 }} />
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.emptyDescription}>
              Aucun membre ne correspond à "{searchQuery}"
            </Text>
          </View>
        );
      }
      return (
        <EmptyState
          icon="account-multiple-outline"
          title="Aucun bénéficiaire"
          description="Vous n'avez pas encore de bénéficiaires enregistrés"
        />
      );
    }
    return null;
  };

  const renderBeneficiaire = ({ item }: { item: Beneficiaire }) => {
    const isPaid = item.estAJourCotisation;
    const photoUrl = item.photoUrl
      ? `${Config.API_URL}/${item.photoUrl.replace(/^\//, "")}`
      : null;

    return (
      <TouchableOpacity
        style={styles.cardTouchable}
        onPress={() =>
          router.push({
            pathname: "/beneficiaire-details",
            params: { data: JSON.stringify(item) },
          })
        }
        activeOpacity={0.7}
      >
        <View style={styles.card}>
          <View style={styles.cardContent}>
            {/* Section Photo / Avatar avec anneau de statut */}
            <View style={styles.avatarContainer}>
              {photoUrl ? (
                <Image source={{ uri: photoUrl }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <User size={24} color="#7F8C8D" />
                </View>
              )}
              {/* Point lumineux de statut */}
              <View
                style={[
                  styles.statusIndicatorDot,
                  { backgroundColor: isPaid ? Colors.success : Colors.error },
                ]}
              />
            </View>

            {/* Section Informations */}
            <View style={styles.infoSection}>
              <Text style={styles.name} numberOfLines={1}>
                {item.prenom} {item.nom}
              </Text>

              {/* Badges de Type */}
              <View style={styles.typeBadgeRow}>
                <View
                  style={[
                    styles.typeBadge,
                    item.type === "ADHERENT"
                      ? styles.typeAdherentBadge
                      : styles.typeChargeBadge,
                  ]}
                >
                  {item.type === "ADHERENT" ? (
                    <UserCheck size={10} color="#00B8E6" style={styles.typeIcon} />
                  ) : (
                    <Heart size={10} color="#C2185B" style={styles.typeIcon} />
                  )}
                  <Text
                    style={[
                      styles.typeBadgeText,
                      item.type === "ADHERENT"
                        ? styles.typeAdherentText
                        : styles.typeChargeText,
                    ]}
                  >
                    {item.type === "ADHERENT" ? "Adhérent" : "Charge"}
                  </Text>
                </View>
              </View>

              {/* Ligne d'icônes simplifiées pour accessibilité */}
              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Hash size={12} color="#7F8C8D" style={styles.metaIcon} />
                  <Text style={styles.metaText} numberOfLines={1}>
                    {item.matricule}
                  </Text>
                </View>
                {item.localiteNom && (
                  <View style={styles.metaItem}>
                    <MapPin size={12} color="#7F8C8D" style={styles.metaIcon} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {item.localiteNom}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Section Statut (Pill) & Chevron */}
            <View style={styles.rightSection}>
              <View
                style={[
                  styles.statusPill,
                  isPaid ? styles.statusPillPaid : styles.statusPillDebt,
                ]}
              >
                {isPaid ? (
                  <CheckCircle2 size={12} color="#4CAF50" style={styles.statusPillIcon} />
                ) : (
                  <AlertTriangle size={12} color="#D32F2F" style={styles.statusPillIcon} />
                )}
                <Text
                  style={[
                    styles.statusPillText,
                    isPaid ? styles.statusPillTextPaid : styles.statusPillTextDebt,
                  ]}
                >
                  {isPaid ? "À jour" : "Non à jour"}
                </Text>
              </View>
              <ChevronRight size={18} color="#BDC3C7" style={styles.chevron} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error && (
        <ErrorMessage
          message={error}
          onRetry={loadBeneficiaires}
          onDismiss={() => setError(null)}
        />
      )}

      <FlatList
        data={filteredBeneficiaires}
        renderItem={renderBeneficiaire}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyComponent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
            title="Actualisation..."
            titleColor={Colors.textSecondary}
          />
        }
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews={true}
        scrollEventThrottle={16}
      />

      {/* Modal Déconnexion Soft UI */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconContainer}>
              <LogOut size={32} color={Colors.error} />
            </View>
            <Text style={styles.modalTitle}>Déconnexion</Text>
            <Text style={styles.modalDescription}>
              Souhaitez-vous vraiment vous déconnecter de votre espace mutuelle ?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelButtonText}>Retour</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                onPress={confirmLogout}
              >
                <Text style={styles.confirmButtonText}>Quitter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    // Espace pour ne pas chevaucher le Bottom Navigation flottant
    marginBottom: 90,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },
  listContent: {
    paddingBottom: Spacing.xl,
  },
  headerComponentContainer: {
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  // Tableaux de Bord (Dashboard)
  dashboardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  dashboardCard: {
    flex: 1,
    borderRadius: BorderRadius.lg, // 16
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 6,
  },
  dashboardTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  dashboardValue: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 18,
  },
  dashboardLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  // Barre de Recherche
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.xl, // 20
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    height: 48,
    ...Shadows.small,
  },
  searchIcon: {
    marginRight: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    color: Colors.text,
    fontSize: Typography.body.fontSize,
    fontWeight: "500",
  },
  clearButton: {
    padding: Spacing.xs,
  },
  // Cartes Bénéficiaires (Card-Based UI, borderRadius 20)
  cardTouchable: {
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.xs,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20, // Bords très arrondis
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg, // 16
    ...Shadows.small,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  // Section Avatar
  avatarContainer: {
    position: "relative",
    marginRight: Spacing.md,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarPlaceholder: {
    backgroundColor: Colors.background,
    justifyContent: "center",
    alignItems: "center",
  },
  statusIndicatorDot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    borderColor: Colors.white,
  },
  // Section Informations
  infoSection: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },
  typeBadgeRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  typeAdherentBadge: {
    backgroundColor: "#E0F7FF",
  },
  typeChargeBadge: {
    backgroundColor: "#FCE4EC",
  },
  typeIcon: {
    marginRight: 4,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  typeAdherentText: {
    color: "#00B8E6",
  },
  typeChargeText: {
    color: "#C2185B",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaIcon: {
    marginRight: 4,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  // Section Droite (Pill & Chevron)
  rightSection: {
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 52,
    paddingLeft: Spacing.sm,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  statusPillPaid: {
    backgroundColor: "rgba(76, 175, 80, 0.12)",
  },
  statusPillDebt: {
    backgroundColor: "rgba(211, 47, 47, 0.12)",
  },
  statusPillIcon: {
    marginRight: 3,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  statusPillTextPaid: {
    color: "#4CAF50",
  },
  statusPillTextDebt: {
    color: "#D32F2F",
  },
  chevron: {
    opacity: 0.7,
  },
  // Empty State & Search No results
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  emptyDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  // Modals Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(44, 62, 80, 0.4)", // Gris-bleu transparent Soft UI
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 24, // Coins très arrondis
    padding: Spacing.xl,
    alignItems: "center",
    width: "100%",
    maxWidth: 320,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.large,
  },
  modalIconContainer: {
    backgroundColor: "rgba(211, 47, 47, 0.1)",
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontSize: Typography.heading.fontSize,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  modalDescription: {
    fontSize: Typography.body.fontSize,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xl,
    lineHeight: 20,
  },
  modalButtons: {
    flexDirection: "row",
    gap: Spacing.sm,
    width: "100%",
  },
  cancelButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    backgroundColor: Colors.white,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.error,
    alignItems: "center",
    ...Shadows.small,
  },
  confirmButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.white,
  },
});
