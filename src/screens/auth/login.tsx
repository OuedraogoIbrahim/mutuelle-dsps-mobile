import { ErrorBanner } from "@/src/components/ErrorBanner";
import { useAuth } from "@/src/contexts/AuthContext";
import {
  User,
  UserCheck,
  Hash,
  ShieldCheck,
  ArrowRight,
  HeartPulse,
} from "lucide-react-native";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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

export default function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();

  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [matricule, setMatricule] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const prenomRef = useRef<TextInput>(null);
  const matriculeRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    if (isSubmitting) return;
    setError(null);

    if (!nom.trim() || !prenom.trim() || !matricule.trim()) {
      setError("Veuillez remplir tous les champs");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ nom: nom.trim(), prenom: prenom.trim(), matricule: matricule.trim() });
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message || "Les informations sont invalides. Vérifiez vos données.";
      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFieldStyle = (field: string) => [
    styles.inputWrapper,
    focusedField === field && styles.inputWrapperFocused,
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero / Branding section ── */}
        <View style={[styles.heroSection, { paddingTop: insets.top + 40 }]}>
          {/* Cercles décoratifs d'arrière-plan */}
          <View style={styles.decorCircleLarge} />
          <View style={styles.decorCircleSmall} />

          {/* Logo / Icône */}
          <View style={styles.logoContainer}>
            <View style={styles.logoOuterRing}>
              <View style={styles.logoInnerCircle}>
                <HeartPulse size={36} color={Colors.white} />
              </View>
            </View>
          </View>

          <Text style={styles.appName}>AppName</Text>
          <Text style={styles.appTagline}>Votre espace adhérent</Text>
        </View>

        {/* ── Carte Formulaire ── */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Connexion</Text>
          <Text style={styles.formSubtitle}>
            Entrez vos informations d'adhérent
          </Text>

          {/* Bannière d'erreur */}
          {error && (
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          )}

          {/* Champ Nom */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Nom de famille</Text>
            <View style={getFieldStyle("nom")}>
              <View style={styles.inputIconContainer}>
                <User
                  size={18}
                  color={focusedField === "nom" ? Colors.primary : Colors.textSecondary}
                />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Ex: OUEDRAOGO"
                placeholderTextColor={Colors.textSecondary}
                value={nom}
                onChangeText={setNom}
                editable={!isSubmitting}
                returnKeyType="next"
                onSubmitEditing={() => prenomRef.current?.focus()}
                onFocus={() => setFocusedField("nom")}
                onBlur={() => setFocusedField(null)}
              />
            </View>
          </View>

          {/* Champ Prénom */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Prénom</Text>
            <View style={getFieldStyle("prenom")}>
              <View style={styles.inputIconContainer}>
                <UserCheck
                  size={18}
                  color={focusedField === "prenom" ? Colors.primary : Colors.textSecondary}
                />
              </View>
              <TextInput
                ref={prenomRef}
                style={styles.input}
                placeholder="Ex: Kader"
                placeholderTextColor={Colors.textSecondary}
                value={prenom}
                onChangeText={setPrenom}
                editable={!isSubmitting}
                returnKeyType="next"
                onSubmitEditing={() => matriculeRef.current?.focus()}
                onFocus={() => setFocusedField("prenom")}
                onBlur={() => setFocusedField(null)}
              />
            </View>
          </View>

          {/* Champ Matricule */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Matricule</Text>
            <View style={getFieldStyle("matricule")}>
              <View style={styles.inputIconContainer}>
                <Hash
                  size={18}
                  color={focusedField === "matricule" ? Colors.primary : Colors.textSecondary}
                />
              </View>
              <TextInput
                ref={matriculeRef}
                style={styles.input}
                placeholder="Votre numéro adhérent"
                placeholderTextColor={Colors.textSecondary}
                value={matricule}
                onChangeText={setMatricule}
                editable={!isSubmitting}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                onFocus={() => setFocusedField("matricule")}
                onBlur={() => setFocusedField(null)}
              />
            </View>
          </View>

          {/* Bouton Se connecter */}
          <TouchableOpacity
            style={[
              styles.loginButton,
              isSubmitting && styles.loginButtonDisabled,
            ]}
            onPress={handleLogin}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <View style={styles.loginButtonContent}>
                <Text style={styles.loginButtonText}>Se connecter</Text>
                <View style={styles.loginButtonIconWrap}>
                  <ArrowRight size={18} color={Colors.primary} />
                </View>
              </View>
            )}
          </TouchableOpacity>

          {/* Note de sécurité */}
          <View style={styles.securityNote}>
            <ShieldCheck size={13} color={Colors.textSecondary} style={{ marginRight: 5 }} />
            <Text style={styles.securityText}>
              Connexion sécurisée — vos données sont protégées
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const HERO_BG = "#0096C7"; // primaryDark

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: HERO_BG,
  },
  scrollContent: {
    flexGrow: 1,
  },

  // ── Hero ──
  heroSection: {
    backgroundColor: HERO_BG,
    alignItems: "center",
    paddingBottom: 56,
    overflow: "hidden",
    position: "relative",
  },
  // Cercles décoratifs
  decorCircleLarge: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "rgba(255,255,255,0.06)",
    top: -60,
    right: -80,
  },
  decorCircleSmall: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: 10,
    left: -40,
  },
  logoContainer: {
    marginBottom: Spacing.lg,
  },
  logoOuterRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.30)",
  },
  logoInnerCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "rgba(255,255,255,0.20)",
    justifyContent: "center",
    alignItems: "center",
  },
  appName: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.white,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  appTagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "500",
  },

  // ── Carte Formulaire ──
  formCard: {
    backgroundColor: Colors.background, // #F4F7FB doux
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: Spacing.xl,
    paddingTop: 32,
    paddingBottom: Spacing.xxl,
    flex: 1,
    minHeight: 480,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
    marginBottom: Spacing.xl,
  },

  // ── Champs ──
  formGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 54,
    ...Shadows.small,
  },
  inputWrapperFocused: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  inputIconContainer: {
    width: 32,
    alignItems: "center",
    marginRight: 6,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },

  // ── Bouton ──
  loginButton: {
    backgroundColor: Colors.primary,
    borderRadius: 18,
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
    ...Shadows.medium,
  },
  loginButtonDisabled: {
    opacity: 0.65,
  },
  loginButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.3,
  },
  loginButtonIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
  },

  // ── Note sécurité ──
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  securityText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
});
