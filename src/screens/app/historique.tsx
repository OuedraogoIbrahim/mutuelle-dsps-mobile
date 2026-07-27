import { EmptyState } from "@/src/components/EmptyState";
import { ErrorMessage } from "@/src/components/ErrorMessage";
import { apiService } from "@/src/services/api";
import { HistoriqueCotisation } from "@/src/types";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  CreditCard,
  Wallet,
  Package,
  Stethoscope,
  TrendingUp,
  User,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
  Shadows,
} from "@/src/constants/theme";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatAmount = (amount: number): string =>
  amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");

const formatDate = (dateStr: string): string => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
};

// ─── Status helpers ────────────────────────────────────────────────────────────

type Statut = "PAYEE" | "EN_ATTENTE" | "EN_RETARD";

const STATUS_CONFIG: Record<
  Statut,
  { label: string; color: string; bg: string; Icon: React.ComponentType<any> }
> = {
  PAYEE: {
    label: "Payée",
    color: "#4CAF50",
    bg: "rgba(76, 175, 80, 0.12)",
    Icon: CheckCircle2,
  },
  EN_ATTENTE: {
    label: "En attente",
    color: "#FF9800",
    bg: "rgba(255, 152, 0, 0.12)",
    Icon: Clock,
  },
  EN_RETARD: {
    label: "En retard",
    color: "#D32F2F",
    bg: "rgba(211, 47, 47, 0.12)",
    Icon: AlertCircle,
  },
};

const getStatus = (statut: string) =>
  STATUS_CONFIG[statut as Statut] ?? STATUS_CONFIG.EN_ATTENTE;

// ─── Component ────────────────────────────────────────────────────────────────

export default function HistoriqueScreen() {
  const [historique, setHistorique] = useState<HistoriqueCotisation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHistorique();
  }, []);

  const loadHistorique = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiService.getHistoriqueCotisations();
      setHistorique(response.data.data);
    } catch {
      setError(
        "Impossible de charger l'historique des cotisations. Veuillez réessayer."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadHistorique();
    setIsRefreshing(false);
  };

  // ── Dashboard stats ──
  const totalAmount = historique.reduce((s, i) => s + i.montantCotisation, 0);
  const paidAmount = historique.reduce((s, i) => s + i.montantPaye, 0);

  // ── Render list header (dashboard) ──
  const renderHeader = () => (
    <View style={styles.headerComponentContainer}>
      {/* Résumé global */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryIconWrap}>
          <TrendingUp size={22} color="#00B8E6" />
        </View>
        <View style={styles.summaryTextWrap}>
          <Text style={styles.summaryLabel}>Total cotisations</Text>
          <Text style={styles.summaryValue}>
            {formatAmount(totalAmount)}{" "}
            <Text style={styles.summaryCurrency}>FCFA</Text>
          </Text>
          <Text style={styles.summaryPaid}>
            Versé : {formatAmount(paidAmount)} FCFA
          </Text>
        </View>
        <View style={styles.summaryCount}>
          <Text style={styles.summaryCountValue}>{historique.length}</Text>
          {/* <Text style={styles.summaryCountLabel}>fiches</Text> */}
        </View>
      </View>
    </View>
  );

  // ── Render card ──
  const renderItem = ({ item }: { item: HistoriqueCotisation }) => {
    const status = getStatus(item.statut);
    const StatusIcon = status.Icon;
    const progress =
      item.montantCotisation > 0
        ? Math.min(item.montantPaye / item.montantCotisation, 1)
        : 0;
    const isPartial =
      item.montantPaye > 0 && item.montantPaye < item.montantCotisation;

    return (
      <View style={styles.card}>
        {/* ── Card top row ── */}
        <View style={styles.cardTop}>
          {/* Avatar / Type */}
          <View style={[styles.avatarContainer, { backgroundColor: item.type === "ADHERENT" ? "rgba(0,184,230,0.10)" : "rgba(194,24,91,0.10)" }]}>
            <User
              size={20}
              color={item.type === "ADHERENT" ? "#00B8E6" : "#C2185B"}
            />
          </View>

          {/* Nom + Pack */}
          <View style={styles.cardTitleSection}>
            <Text style={styles.cardName} numberOfLines={1}>
              {item.prenom} {item.nom}
            </Text>
            <View style={styles.packRow}>
              <Package size={11} color={Colors.textSecondary} style={{ marginRight: 4 }} />
              <Text style={styles.packLabel} numberOfLines={1}>
                {item.packNom}
              </Text>
            </View>
          </View>

          {/* Pill statut */}
          <View style={[styles.statusPill, { backgroundColor: status.bg }]}>
            <StatusIcon size={11} color={status.color} style={{ marginRight: 3 }} />
            <Text style={[styles.statusPillText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        {/* ── Montants ── */}
        <View style={styles.amountsRow}>
          <AmountBlock
            label="Cotisation"
            value={`${formatAmount(item.montantCotisation)} FCFA`}
            color={Colors.text}
            Icon={Wallet}
          />
          <View style={styles.amountDivider} />
          <AmountBlock
            label="Versé"
            value={`${formatAmount(item.montantPaye)} FCFA`}
            color={
              item.statut === "PAYEE"
                ? "#4CAF50"
                : isPartial
                ? "#FF9800"
                : "#D32F2F"
            }
            Icon={CreditCard}
          />
        </View>

        {/* ── Barre de progression ── */}
        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(progress * 100)}%` as any,
                  backgroundColor:
                    progress >= 1
                      ? "#4CAF50"
                      : progress > 0
                      ? "#FF9800"
                      : "#EF5350",
                },
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>
            {Math.round(progress * 100)}% versé
          </Text>
        </View>

        {/* ── Détails bas ── */}
        <View style={styles.cardDetails}>
          <DetailChip
            Icon={Calendar}
            label="Paiement"
            value={formatDate(item.datePaiement)}
          />
          <DetailChip
            Icon={Stethoscope}
            label="Début soins"
            value={formatDate(item.dateDebutSoins)}
          />
          {item.methodePaiement && (
            <DetailChip
              Icon={CreditCard}
              label="Mode"
              value={item.methodePaiement}
            />
          )}
        </View>
      </View>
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
          onRetry={loadHistorique}
          onDismiss={() => setError(null)}
        />
      )}

      <FlatList
        data={historique}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          !error ? (
            <EmptyState
              icon="history"
              title="Aucune cotisation"
              description="Vous n'avez pas encore de cotisations enregistrées"
            />
          ) : null
        }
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
    </View>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function AmountBlock({
  label,
  value,
  color,
  Icon,
}: {
  label: string;
  value: string;
  color: string;
  Icon: React.ComponentType<any>;
}) {
  return (
    <View style={styles.amountBlock}>
      <View style={styles.amountIconWrap}>
        <Icon size={13} color={Colors.textSecondary} />
      </View>
      <Text style={styles.amountLabel}>{label}</Text>
      <Text style={[styles.amountValue, { color }]}>{value}</Text>
    </View>
  );
}

function DetailChip({
  Icon,
  label,
  value,
}: {
  Icon: React.ComponentType<any>;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailChip}>
      <Icon size={12} color={Colors.primary} style={{ marginRight: 4 }} />
      <Text style={styles.detailChipLabel}>{label} : </Text>
      <Text style={styles.detailChipValue}>{value}</Text>
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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

  // ── Header / Dashboard ──
  headerComponentContainer: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  summaryIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,184,230,0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  summaryTextWrap: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
  },
  summaryCurrency: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  summaryPaid: {
    fontSize: 11,
    color: "#4CAF50",
    fontWeight: "600",
    marginTop: 2,
  },
  summaryCount: {
    alignItems: "center",
    paddingLeft: Spacing.md,
    borderLeftWidth: 1,
    borderLeftColor: Colors.divider,
  },
  summaryCountValue: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.primary,
  },
  summaryCountLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  // ── Cards ──
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.xs,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.small,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  cardTitleSection: {
    flex: 1,
    justifyContent: "center",
  },
  cardName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 3,
  },
  packRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  packLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
  },

  // Status pill
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: BorderRadius.md,
    marginLeft: Spacing.sm,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // Amounts row
  amountsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.md,
  },
  amountBlock: {
    flex: 1,
    alignItems: "center",
  },
  amountIconWrap: {
    marginBottom: 3,
  },
  amountLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: "500",
    marginBottom: 3,
  },
  amountValue: {
    fontSize: 13,
    fontWeight: "800",
  },
  amountDivider: {
    width: 1,
    height: 36,
    backgroundColor: Colors.divider,
    marginHorizontal: Spacing.sm,
  },

  // Progress bar
  progressSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.divider,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textSecondary,
    width: 52,
    textAlign: "right",
  },

  // Detail chips
  cardDetails: {
    flexDirection: "column",
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  detailChip: {
    flexDirection: "row",
    alignItems: "center",
  },
  detailChipLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  detailChipValue: {
    fontSize: 11,
    color: Colors.text,
    fontWeight: "700",
  },
});
