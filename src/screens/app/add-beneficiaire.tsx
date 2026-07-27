import { apiService } from "@/src/services/api";
import {
  User,
  UserCheck,
  Calendar,
  Mail,
  Phone,
  Briefcase,
  Camera,
  Pencil,
  AlertCircle,
  CheckCircle2,
  UserPlus,
  ArrowRight,
  Mars,
  Venus,
  Heart,
  Users,
  Baby,
  X,
  Map,
  MapPin,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
  Shadows,
} from "@/src/constants/theme";

// ─── Types ─────────────────────────────────────────────────────────────────────

type Sexe = "M" | "F";
type LienParente = "FILS" | "FILLE" | "PARENT" | "AUTRE";
type SituationMatrimoniale = "CELIBATAIRE" | "MARIE" | "DIVORCEE" | "VEUVE";

// ─── Config des sélecteurs ─────────────────────────────────────────────────────

const SEXE_OPTIONS: { value: Sexe; label: string; Icon: any }[] = [
  { value: "M", label: "Masculin", Icon: Mars },
  { value: "F", label: "Féminin", Icon: Venus },
];

const LIEN_OPTIONS: { value: LienParente; label: string; Icon: any }[] = [
  { value: "FILS", label: "Fils", Icon: Baby },
  { value: "FILLE", label: "Fille", Icon: Baby },
  { value: "PARENT", label: "Parent", Icon: Heart },
  { value: "AUTRE", label: "Autre", Icon: Users },
];

const SITUATION_OPTIONS: { value: SituationMatrimoniale; label: string }[] = [
  { value: "CELIBATAIRE", label: "Célibataire" },
  { value: "MARIE", label: "Marié(e)" },
  { value: "DIVORCEE", label: "Divorcé(e)" },
  { value: "VEUVE", label: "Veuf(ve)" },
];

// ─── Component ─────────────────────────────────────────────────────────────────

export default function AddBeneficiaireScreen() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    sexe: "M" as Sexe,
    dateNaissance: "",
    lieuNaissance: "",
    email: "",
    telephone: "",
    adresse: "",
    localiteId: "",
    lienParente: "FILS" as LienParente,
    situationMatrimoniale: "CELIBATAIRE" as SituationMatrimoniale,
    fonction: "",
  });

  const [photo, setPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const [localites, setLocalites] = useState<{ id: string; nom: string }[]>([]);
  const [isLoadingLocalites, setIsLoadingLocalites] = useState(false);

  // Refs for keyboard navigation
  const prenomRef = useRef<TextInput>(null);
  const dateRef = useRef<TextInput>(null);
  const lieuNaissanceRef = useRef<TextInput>(null);
  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const adresseRef = useRef<TextInput>(null);
  const fonctionRef = useRef<TextInput>(null);

  // Charger la liste des localités
  React.useEffect(() => {
    const fetchLocalites = async () => {
      setIsLoadingLocalites(true);
      try {
        const response = await apiService.getLocalites();
        const data = response.data ?? [];
        setLocalites(data);
      } catch {
        // Erreur silencieuse : le champ affichera "Aucune localité disponible"
      } finally {
        setIsLoadingLocalites(false);
      }
    };
    fetchLocalites();
  }, []);

  const update = (key: keyof typeof formData, value: string) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  // Ferme le clavier et réinitialise le focus avant toute sélection de pill
  const selectOption = (key: keyof typeof formData, value: string) => {
    Keyboard.dismiss();
    setFocusedField(null);
    update(key, value);
  };

  const pickImage = async () => {
    try {
      // Demander la permission d'accès aux photos (obligatoire sur APK standalone)
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        setError("L'accès à la galerie photos est nécessaire pour ajouter une photo.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (!result.canceled) setPhoto(result.assets[0].uri);
    } catch (e: any) {
      setError("Erreur sélection photo : " + (e?.message ?? String(e)));
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setError(null);

    if (!formData.nom.trim() || !formData.prenom.trim()) {
      setError("Le nom et le prénom sont obligatoires");
      return;
    }
    if (!photo) {
      setError("La photo est obligatoire");
      return;
    }
    if (!formData.dateNaissance.trim()) {
      setError("La date de naissance est obligatoire");
      return;
    }
    if (!formData.lieuNaissance.trim()) {
      setError("Le lieu de naissance est obligatoire");
      return;
    }
    if (!formData.adresse.trim()) {
      setError("L'adresse est obligatoire");
      return;
    }
    if (!formData.localiteId.trim()) {
      setError("La localité est obligatoire");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiService.createPersonneACharge({
        photoUri: photo,
        data: formData,
      });
      setSuccessModalVisible(true);
    } catch (err: any) {
      const data = err?.response?.data ?? {};
      const rawText = err?.response?.rawText ?? "";

      // Extraire le message selon la structure Spring Boot :
      // 1. data.message (simple)
      // 2. data.errors (objet { champ: message } ou tableau de strings)
      // 3. data.fieldErrors (tableau [{ field, message }])
      // 4. rawText brut si rien d'autre
      let displayMsg = "";

      if (data?.errors) {
        if (Array.isArray(data.errors)) {
          displayMsg = data.errors.join("\n");
        } else if (typeof data.errors === "object") {
          displayMsg = Object.entries(data.errors)
            .map(([field, msg]) => `• ${msg}`)
            .join("\n");
        }
      } else if (data?.fieldErrors && Array.isArray(data.fieldErrors)) {
        displayMsg = data.fieldErrors
          .map((fe: any) => `• ${fe.defaultMessage ?? fe.message ?? (fe.field ?? fe.objectName)}`)
          .join("\n");
      } else if (data?.message) {
        displayMsg = data.message;
      } else if (rawText) {
        displayMsg = rawText;
      } else {
        displayMsg = err?.message ?? "Impossible d'ajouter la personne à charge";
      }

      setError(`${displayMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessModalVisible(false);
    router.back();
  };

  // ── Helpers ──
  const fieldStyle = (field: string) => [
    styles.inputWrapper,
    focusedField === field && styles.inputWrapperFocused,
  ];

  // ── Render ──
  return (
    <>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Zone Photo ── */}
          <View style={styles.photoSection}>
            <TouchableOpacity
              style={styles.photoWrapper}
              onPress={pickImage}
              activeOpacity={0.85}
            >
              {photo ? (
                <>
                  <Image source={{ uri: photo }} style={styles.photo} />
                  <View style={styles.photoEditOverlay}>
                    <Pencil size={16} color={Colors.white} />
                  </View>
                </>
              ) : (
                <View style={styles.photoPlaceholder}>
                  <View style={styles.photoIconRing}>
                    <Camera size={28} color={Colors.primary} />
                  </View>
                  <Text style={styles.photoPlaceholderText}>Ajouter une photo</Text>
                  <Text style={styles.photoPlaceholderSub}>Appuyez pour choisir</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* ── Bannière erreur ── */}
          {error && (
            <View style={styles.errorBanner}>
              <AlertCircle size={18} color="#D32F2F" style={{ marginRight: 8 }} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={() => setError(null)} style={{ padding: 4 }}>
                <X size={16} color="#D32F2F" />
              </TouchableOpacity>
            </View>
          )}

          {/* ── Formulaire ── */}
          <View style={styles.formCard}>

            {/* Section : Identité */}
            <SectionHeader label="Identité" />

            {/* Nom */}
            <FormField label="Nom *">
              <View style={fieldStyle("nom")}>
                <FieldIcon Icon={User} focused={focusedField === "nom"} />
                <TextInput
                  style={styles.input}
                  placeholder="Nom de famille"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.nom}
                  onChangeText={(t) => update("nom", t)}
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => prenomRef.current?.focus()}
                  // onFocus={() => setFocusedField("nom")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* Prénom */}
            <FormField label="Prénom *">
              <View style={fieldStyle("prenom")}>
                <FieldIcon Icon={UserCheck} focused={focusedField === "prenom"} />
                <TextInput
                  ref={prenomRef}
                  style={styles.input}
                  placeholder="Prénom"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.prenom}
                  onChangeText={(t) => update("prenom", t)}
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => dateRef.current?.focus()}
                  // onFocus={() => setFocusedField("prenom")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* Sexe */}
            <FormField label="Sexe">
              <View style={styles.pillRow}>
                {SEXE_OPTIONS.map(({ value, label, Icon }) => (
                  <TouchableOpacity
                    key={value}
                    style={[styles.pill, formData.sexe === value && styles.pillSelected]}
                    onPress={() => selectOption("sexe", value)}
                    activeOpacity={0.75}
                  >
                    <Icon
                      size={15}
                      color={formData.sexe === value ? Colors.white : Colors.textSecondary}
                      style={{ marginRight: 5 }}
                    />
                    <Text style={[styles.pillText, formData.sexe === value && styles.pillTextSelected]}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </FormField>

            {/* Date de naissance */}
            <FormField label="Date de naissance *">
              <View style={fieldStyle("dateNaissance")}>
                <FieldIcon Icon={Calendar} focused={focusedField === "dateNaissance"} />
                <TextInput
                  ref={dateRef}
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.dateNaissance}
                  onChangeText={(t) => update("dateNaissance", t)}
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => lieuNaissanceRef.current?.focus()}
                  // onFocus={() => setFocusedField("dateNaissance")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* Lieu de naissance */}
            <FormField label="Lieu de naissance *">
              <View style={fieldStyle("lieuNaissance")}>
                <FieldIcon Icon={Map} focused={focusedField === "lieuNaissance"} />
                <TextInput
                  ref={lieuNaissanceRef}
                  style={styles.input}
                  placeholder="Lieu de naissance"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.lieuNaissance}
                  onChangeText={(t) => update("lieuNaissance", t)}
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                  // onFocus={() => setFocusedField("lieuNaissance")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* ── Section : Contact ── */}
            <SectionHeader label="Contact" />

            {/* Email */}
            <FormField label="Email">
              <View style={fieldStyle("email")}>
                <FieldIcon Icon={Mail} focused={focusedField === "email"} />
                <TextInput
                  ref={emailRef}
                  style={styles.input}
                  placeholder="adresse@email.com"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.email}
                  onChangeText={(t) => update("email", t)}
                  keyboardType="email-address"
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => phoneRef.current?.focus()}
                  // onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* Téléphone */}
            <FormField label="Téléphone">
              <View style={fieldStyle("telephone")}>
                <FieldIcon Icon={Phone} focused={focusedField === "telephone"} />
                <TextInput
                  ref={phoneRef}
                  style={styles.input}
                  placeholder="+226 XX XX XX XX"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.telephone}
                  onChangeText={(t) => update("telephone", t)}
                  keyboardType="phone-pad"
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => adresseRef.current?.focus()}
                  // onFocus={() => setFocusedField("telephone")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* Adresse */}
            <FormField label="Adresse *">
              <View style={fieldStyle("adresse")}>
                <FieldIcon Icon={MapPin} focused={focusedField === "adresse"} />
                <TextInput
                  ref={adresseRef}
                  style={styles.input}
                  placeholder="Adresse (Ex: Rue de la Paix)"
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.adresse}
                  onChangeText={(t) => update("adresse", t)}
                  editable={!isSubmitting}
                  returnKeyType="next"
                  onSubmitEditing={() => fonctionRef.current?.focus()}
                  // onFocus={() => setFocusedField("adresse")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* Localité */}
            <FormField label="Localité *">
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillRowScroll}
              >
                {isLoadingLocalites ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : localites.length === 0 ? (
                  <Text style={styles.emptyText}>Aucune localité disponible</Text>
                ) : (
                  localites.map((loc) => (
                    <TouchableOpacity
                      key={loc.id}
                      style={[
                        styles.pillScrollItem,
                        formData.localiteId === loc.id && styles.pillSelected,
                      ]}
                      onPress={() => selectOption("localiteId", loc.id)}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          formData.localiteId === loc.id && styles.pillTextSelected,
                        ]}
                      >
                        {loc.nom}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            </FormField>

            {/* ── Section : Situation ── */}
            <SectionHeader label="Situation" />

            {/* Lien de parenté */}
            <FormField label="Lien de parenté">
              <View style={styles.pillGrid}>
                {LIEN_OPTIONS.map(({ value, label, Icon }) => (
                  <TouchableOpacity
                    key={value}
                    style={[
                      styles.pillGridItem,
                      formData.lienParente === value && styles.pillSelected,
                    ]}
                    onPress={() => selectOption("lienParente", value)}
                    activeOpacity={0.75}
                  >
                    <Icon
                      size={14}
                      color={formData.lienParente === value ? Colors.white : Colors.textSecondary}
                      style={{ marginRight: 4 }}
                    />
                    <Text
                      style={[
                        styles.pillText,
                        formData.lienParente === value && styles.pillTextSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </FormField>

            {/* Situation matrimoniale */}
            <FormField label="Situation matrimoniale">
              <View style={styles.pillGrid}>
                {SITUATION_OPTIONS.map(({ value, label }) => (
                  <TouchableOpacity
                    key={value}
                    style={[
                      styles.pillGridItem,
                      formData.situationMatrimoniale === value && styles.pillSelected,
                    ]}
                    onPress={() => selectOption("situationMatrimoniale", value)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        formData.situationMatrimoniale === value && styles.pillTextSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </FormField>

            {/* Fonction */}
            <FormField label="Fonction / Profession">
              <View style={fieldStyle("fonction")}>
                <FieldIcon Icon={Briefcase} focused={focusedField === "fonction"} />
                <TextInput
                  ref={fonctionRef}
                  style={styles.input}
                  placeholder="Ex: Enseignant, Commerçant..."
                  placeholderTextColor={Colors.textSecondary}
                  value={formData.fonction}
                  onChangeText={(t) => update("fonction", t)}
                  editable={!isSubmitting}
                  returnKeyType="done"
                  // onFocus={() => setFocusedField("fonction")}
                  onBlur={() => setFocusedField(null)}
                />
              </View>
            </FormField>

            {/* ── Bouton Ajouter ── */}
            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <View style={styles.submitButtonContent}>
                  <UserPlus size={18} color={Colors.white} style={{ marginRight: 8 }} />
                  <Text style={styles.submitButtonText}>Ajouter la personne</Text>
                  <View style={styles.submitButtonArrow}>
                    <ArrowRight size={16} color={Colors.primary} />
                  </View>
                </View>
              )}
            </TouchableOpacity>

            <View style={{ height: Spacing.xl }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Modal Succès ── */}
      <Modal
        visible={successModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <CheckCircle2 size={44} color="#4CAF50" />
            </View>
            <Text style={styles.modalTitle}>Ajouté avec succès !</Text>
            <Text style={styles.modalSubtitle}>
              La personne à charge a bien été enregistrée dans le système.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleSuccessClose}
              activeOpacity={0.85}
            >
              <Text style={styles.modalButtonText}>Retour à la liste</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({ label }: { label: string }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderLine} />
      <Text style={styles.sectionHeaderText}>{label}</Text>
      <View style={styles.sectionHeaderLine} />
    </View>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function FieldIcon({ Icon, focused }: { Icon: any; focused: boolean }) {
  return (
    <View style={styles.inputIconContainer}>
      <Icon size={17} color={focused ? Colors.primary : Colors.textSecondary} />
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // ── Photo ──
  photoSection: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  photoWrapper: {
    position: "relative",
  },
  photo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  photoEditOverlay: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  photoPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(0,184,230,0.07)",
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  photoIconRing: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,184,230,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  photoPlaceholderText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "700",
    marginTop: 4,
  },
  photoPlaceholderSub: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontWeight: "400",
  },

  // ── Erreur ──
  errorBanner: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    backgroundColor: "rgba(211,47,47,0.08)",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(211,47,47,0.20)",
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#D32F2F",
    fontWeight: "500",
  },

  // ── Carte formulaire ──
  formCard: {
    margin: Spacing.lg,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.lg,
    ...Shadows.small,
  },

  // ── Section header ──
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    marginBottom: -Spacing.xs,
  },
  sectionHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.divider,
  },
  sectionHeaderText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  // ── Champ ──
  formGroup: {
    gap: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 50,
  },
  inputWrapperFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  inputIconContainer: {
    width: 28,
    alignItems: "center",
    marginRight: 6,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },

  // ── Pills (sélection) ──
  pillRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  pillGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  pill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  pillGridItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    paddingHorizontal: Spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    minWidth: "47%",
    flex: 1,
  },
  pillSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  pillTextSelected: {
    color: Colors.white,
  },

  // ── Bouton Ajouter ──
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.sm,
    ...Shadows.medium,
  },
  submitButtonDisabled: {
    opacity: 0.65,
  },
  submitButtonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  submitButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.3,
  },
  submitButtonArrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.white,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },

  // ── Modal Succès ──
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 32,
    width: "100%",
    alignItems: "center",
    ...Shadows.large,
  },
  modalIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(76,175,80,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  modalSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  modalButton: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 40,
    alignItems: "center",
    width: "100%",
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.white,
  },
  pillRowScroll: {
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  pillScrollItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    paddingHorizontal: Spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontStyle: "italic",
  },
});
