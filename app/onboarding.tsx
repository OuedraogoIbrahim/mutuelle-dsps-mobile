import React, { useRef, useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Dimensions,
  StatusBar,
  ActivityIndicator,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Heart,
  UserPlus,
  Camera,
  ArrowRight,
  Sparkles,
  ChevronRight,
  ShieldAlert,
  HeartPulse
} from "lucide-react-native";
import { Colors, Spacing, BorderRadius, Shadows, Typography } from "@/src/constants/theme";
import { storage } from "@/src/utils/storage";
import { useAuth } from "@/src/contexts/AuthContext";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  type: "dashboard" | "profile" | "add";
  icon: React.ReactNode;
  themeColor: string;
  lightBg: string;
}

export default function OnboardingScreen() {
  const { isSignedIn } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  
  const flatListRef = useRef<FlatList>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const slides: OnboardingSlide[] = [
    {
      id: "1",
      title: "Suivez vos cotisations",
      subtitle: "Visualisez le nombre d'adhérents à jour et les cotisations en retard en un coup d'œil.",
      type: "dashboard",
      icon: <Sparkles size={24} color="#00B8E6" />,
      themeColor: "#00B8E6",
      lightBg: "#E0F7FF",
    },
    {
      id: "2",
      title: "Gérez vos bénéficiaires",
      subtitle: "Consultez les détails complets de chaque membre, son historique de cotisations et son statut de couverture.",
      type: "profile",
      icon: <UserCheck size={24} color="#4CAF50" />,
      themeColor: "#4CAF50",
      lightBg: "#E8F5E9",
    },
    {
      id: "3",
      title: "Ajoutez des membres",
      subtitle: "Enregistrez de nouveaux bénéficiaires en quelques instants.",
      type: "add",
      icon: <UserPlus size={24} color="#FF9800" />,
      themeColor: "#FF9800",
      lightBg: "#FFF3E0",
    },
  ];

  useEffect(() => {
    if (isCompleting) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.1,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isCompleting]);

  const handleComplete = async () => {
    setIsCompleting(true);
    setCurrentStep(0);
    
    // Animer la barre de chargement de 0 à 100% sur 3.2s
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 3200,
      useNativeDriver: false,
    }).start();

    // Transition des étapes
    setTimeout(() => {
      setCurrentStep(1);
    }, 1000);
    
    setTimeout(() => {
      setCurrentStep(2);
    }, 2000);

    setTimeout(async () => {
      setCurrentStep(3);
      try {
        await storage.setOnboardingCompleted(true);
        if (isSignedIn) {
          router.replace("/(tabs)/beneficiaires");
        } else {
          router.replace("/(auth)/login");
        }
      } catch (error) {
        router.replace("/(auth)/login");
      }
    }, 3200);
  };

  const renderStepRow = (stepIndex: number, text: string) => {
    let icon = null;
    let textStyle: any = styles.stepTextPending;

    if (currentStep > stepIndex) {
      icon = <CheckCircle2 size={16} color={Colors.success} />;
      textStyle = styles.stepTextCompleted;
    } else if (currentStep === stepIndex) {
      icon = <ActivityIndicator size="small" color={Colors.primary} style={{ transform: [{ scale: 0.8 }] }} />;
      textStyle = styles.stepTextActive;
    } else {
      icon = <View style={styles.stepDotPending} />;
      textStyle = styles.stepTextPending;
    }

    return (
      <View key={stepIndex} style={styles.stepRow}>
        <View style={styles.stepIconContainer}>{icon}</View>
        <Text style={textStyle}>{text}</Text>
      </View>
    );
  };

  const handleNext = () => {
    if (activeIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: activeIndex + 1,
        animated: true,
      });
      setActiveIndex(activeIndex + 1);
    } else {
      handleComplete();
    }
  };

  const handleScroll = (event: any) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / SCREEN_WIDTH);
    if (index !== activeIndex && index >= 0 && index < slides.length) {
      setActiveIndex(index);
    }
  };

  const renderDashboardVisual = () => {
    return (
      <View style={styles.visualContainer}>
        {/* Mock Title bar representing app dashboard */}
        <View style={styles.mockHeader}>
          <Text style={styles.mockHeaderTitle}>Tableau de bord</Text>
        </View>

        {/* Mock Stats Cards */}
        <View style={styles.mockDashboardRow}>
          {/* Card 1: Total */}
          <View style={[styles.mockStatCard, { backgroundColor: "#E0F7FF" }]}>
            <View style={[styles.mockIconContainer, { backgroundColor: "rgba(0, 184, 230, 0.15)" }]}>
              <Users size={16} color="#00B8E6" />
            </View>
            <Text style={[styles.mockStatValue, { color: "#0096C7" }]}>12</Text>
            <Text style={styles.mockStatLabel}>Membres</Text>
          </View>

          {/* Card 2: A jour */}
          <View style={[styles.mockStatCard, { backgroundColor: "#E8F5E9" }]}>
            <View style={[styles.mockIconContainer, { backgroundColor: "rgba(76, 175, 80, 0.15)" }]}>
              <CheckCircle2 size={16} color="#4CAF50" />
            </View>
            <Text style={[styles.mockStatValue, { color: "#2E7D32" }]}>10</Text>
            <Text style={styles.mockStatLabel}>À jour</Text>
          </View>

          {/* Card 3: Dette */}
          <View style={[styles.mockStatCard, { backgroundColor: "#FFEBEE" }]}>
            <View style={[styles.mockIconContainer, { backgroundColor: "rgba(211, 47, 47, 0.15)" }]}>
              <AlertTriangle size={16} color="#D32F2F" />
            </View>
            <Text style={[styles.mockStatValue, { color: "#C62828" }]}>2</Text>
            <Text style={styles.mockStatLabel}>Non à jour</Text>
          </View>
        </View>

        {/* Mock List item under it */}
        <View style={styles.mockListItem}>
          <View style={styles.mockListItemLeft}>
            <View style={styles.mockAvatar} />
            <View style={styles.mockListText}>
              <View style={styles.mockSkeletonLineLong} />
              <View style={styles.mockSkeletonLineShort} />
            </View>
          </View>
          <View style={[styles.mockBadge, { backgroundColor: "rgba(76, 175, 80, 0.1)" }]}>
            <Text style={[styles.mockBadgeText, { color: "#4CAF50" }]}>À jour</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderProfileVisual = () => {
    return (
      <View style={styles.visualContainer}>
        {/* Mock Profile Card */}
        <View style={styles.mockProfileCard}>
          {/* Avatar and name */}
          <View style={styles.mockProfileHeader}>
            <View style={[styles.mockProfileAvatar, { borderColor: "#4CAF50" }]}>
              <UserCheck size={28} color="#4CAF50" />
            </View>
            <View style={{ marginLeft: Spacing.md, flex: 1 }}>
              <Text style={styles.mockProfileName}>Marie Koné</Text>
              <Text style={styles.mockProfileMatricule}>MAT-2026-0849</Text>
            </View>
            <View style={[styles.mockBadge, { backgroundColor: "rgba(76, 175, 80, 0.15)" }]}>
              <Text style={[styles.mockBadgeText, { color: "#4CAF50" }]}>À jour</Text>
            </View>
          </View>

          <View style={styles.mockProfileDivider} />

          {/* Details list */}
          <View style={styles.mockProfileRow}>
            <Heart size={14} color="#7F8C8D" />
            <Text style={styles.mockProfileLabel}>Type :</Text>
            <Text style={styles.mockProfileValue}>Conjoint (Bénéficiaire)</Text>
          </View>
          <View style={styles.mockProfileRow}>
            <Users size={14} color="#7F8C8D" />
            <Text style={styles.mockProfileLabel}>Parent :</Text>
            <Text style={styles.mockProfileValue}>Adh. Principal (M. Koné)</Text>
          </View>
          <View style={styles.mockProfileRow}>
            <Sparkles size={14} color="#7F8C8D" />
            <Text style={styles.mockProfileLabel}>Couverture :</Text>
            <Text style={[styles.mockProfileValue, { color: "#4CAF50", fontWeight: "700" }]}>Active (100%)</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderAddVisual = () => {
    return (
      <View style={styles.visualContainer}>
        <View style={styles.mockFormCard}>
          <Text style={styles.mockFormTitle}>Nouveau membre</Text>
          
          {/* Photo Uploader */}
          <View style={styles.mockPhotoWrapper}>
            <View style={styles.mockPhotoContainer}>
              <Camera size={20} color="#7F8C8D" />
            </View>
            <Text style={styles.mockPhotoLabel}>Ajouter une photo</Text>
          </View>

          {/* Form Input Skeletons */}
          <View style={styles.mockInputGroup}>
            <View style={styles.mockInputLabelSkeleton} />
            <View style={[styles.mockInputWrapper, { borderColor: "#FF9800" }]}>
              <View style={styles.mockInputTextSkeleton} />
              <View style={styles.mockCursor} />
            </View>
          </View>

          <View style={styles.mockInputGroup}>
            <View style={styles.mockInputLabelSkeleton} />
            <View style={styles.mockInputWrapper}>
              <View style={[styles.mockInputTextSkeleton, { width: "40%" }]} />
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderSlideVisual = (type: "dashboard" | "profile" | "add") => {
    switch (type) {
      case "dashboard":
        return renderDashboardVisual();
      case "profile":
        return renderProfileVisual();
      case "add":
        return renderAddVisual();
      default:
        return null;
    }
  };

  const renderItem = ({ item }: { item: OnboardingSlide }) => {
    return (
      <View style={styles.slide}>
        {/* Visual Graphic Representation */}
        <View style={styles.imageSection}>
          <View style={[styles.visualBackgroundCircle, { backgroundColor: item.lightBg }]}>
            {renderSlideVisual(item.type)}
          </View>
        </View>

        {/* Text Section */}
        <View style={styles.textSection}>
          <View style={[styles.badgeIcon, { backgroundColor: item.lightBg }]}>
            {item.icon}
          </View>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>
    );
  };

  if (isCompleting) {
    const widthPercent = progressAnim.interpolate({
      inputRange: [0, 100],
      outputRange: ["0%", "100%"],
    });

    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        
        {/* Cercles décoratifs d'arrière-plan */}
        <View style={styles.decorCircleLarge} />
        <View style={styles.decorCircleSmall} />

        <View style={styles.loadingContent}>
          {/* Logo en pulsation */}
          <Animated.View style={[styles.loadingLogoContainer, { transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.loadingLogoOuterRing}>
              <View style={styles.loadingLogoInnerCircle}>
                <HeartPulse size={36} color={Colors.white} />
              </View>
            </View>
          </Animated.View>

          {/* Carte des tâches */}
          <View style={styles.loadingCard}>
            <Text style={styles.loadingTitle}>Préparation de votre espace</Text>
            <Text style={styles.loadingSubtitle}>
              Configuration initiale en cours...
            </Text>

            {/* Barre de progression */}
            <View style={styles.progressBarBg}>
              <Animated.View style={[styles.progressBarFill, { width: widthPercent }]} />
            </View>

            {/* Étapes de chargement */}
            <View style={styles.stepsList}>
              {renderStepRow(0, "Initialisation de l'application")}
              {renderStepRow(1, "Chargement des écrans et des ressources")}
              {renderStepRow(2, "Sécurisation de votre espace adhérent")}
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      {/* Skip Button at the top */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleComplete}
          style={styles.skipButton}
          activeOpacity={0.6}
        >
          <Text style={styles.skipButtonText}>Passer</Text>
          <ChevronRight size={16} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Horizontal Slides list */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        decelerationRate="fast"
      />

      {/* Footer Area with Dots indicator and CTA */}
      <View style={styles.footer}>
        {/* Dots indicators */}
        <View style={styles.dotsContainer}>
          {slides.map((_, index) => {
            const isActive = index === activeIndex;
            return (
              <View
                key={index}
                style={[
                  styles.dot,
                  isActive
                    ? {
                        backgroundColor: slides[activeIndex].themeColor,
                        width: 24,
                      }
                    : {
                        backgroundColor: "#D6DBDF",
                        width: 8,
                      },
                ]}
              />
            );
          })}
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          onPress={handleNext}
          style={[
            styles.ctaButton,
            { backgroundColor: slides[activeIndex].themeColor },
          ]}
          activeOpacity={0.8}
        >
          <Text style={styles.ctaButtonText}>
            {activeIndex === slides.length - 1 ? "Commencer" : "Suivant"}
          </Text>
          <ArrowRight size={18} color={Colors.white} style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    height: 60,
    justifyContent: "center",
    alignItems: "flex-end",
    paddingHorizontal: Spacing.xl,
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    backgroundColor: "rgba(127, 140, 141, 0.08)",
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginRight: 2,
  },
  slide: {
    width: SCREEN_WIDTH,
    flex: 1,
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 40,
  },
  imageSection: {
    flex: 1.1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  visualBackgroundCircle: {
    width: SCREEN_WIDTH * 0.85,
    height: SCREEN_WIDTH * 0.85,
    borderRadius: (SCREEN_WIDTH * 0.85) / 2,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.medium,
    shadowColor: "rgba(0,0,0,0.03)",
  },
  textSection: {
    flex: 0.9,
    alignItems: "center",
    paddingHorizontal: Spacing.xxl + Spacing.sm,
  },
  badgeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
    ...Shadows.small,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: Colors.text,
    textAlign: "center",
    marginBottom: Spacing.md,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: "400",
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xxl + 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 100,
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
  },
  ctaButton: {
    flexDirection: "row",
    height: 52,
    paddingHorizontal: Spacing.xl + 4,
    borderRadius: BorderRadius.xl,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.medium,
    shadowOpacity: 0.2,
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.white,
  },

  // ── VISUAL COMPONENTS STYLING ──
  visualContainer: {
    width: SCREEN_WIDTH * 0.72,
    backgroundColor: Colors.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.large,
  },

  // Slide 1 - Dashboard
  mockHeader: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    paddingBottom: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  mockHeaderTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  mockDashboardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: Spacing.md,
  },
  mockStatCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    alignItems: "center",
  },
  mockIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  mockStatValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  mockStatLabel: {
    fontSize: 8,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  mockListItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  mockListItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  mockAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#E2E8F0",
  },
  mockListText: {
    marginLeft: Spacing.sm,
    gap: 4,
  },
  mockSkeletonLineLong: {
    width: 50,
    height: 6,
    backgroundColor: "#CBD5E1",
    borderRadius: 3,
  },
  mockSkeletonLineShort: {
    width: 30,
    height: 5,
    backgroundColor: "#E2E8F0",
    borderRadius: 2.5,
  },
  mockBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: BorderRadius.full,
  },
  mockBadgeText: {
    fontSize: 9,
    fontWeight: "700",
  },

  // Slide 2 - Profile
  mockProfileCard: {
    paddingVertical: Spacing.xs,
  },
  mockProfileHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  mockProfileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F4F7FB",
  },
  mockProfileName: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
  },
  mockProfileMatricule: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  mockProfileDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.md,
  },
  mockProfileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  mockProfileLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginLeft: Spacing.sm,
    width: 80,
  },
  mockProfileValue: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.text,
    flex: 1,
  },

  // Slide 3 - Add Form
  mockFormCard: {
    paddingVertical: Spacing.xs,
  },
  mockFormTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  mockPhotoWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  mockPhotoContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  mockPhotoLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: "500",
    marginLeft: Spacing.md,
  },
  mockInputGroup: {
    marginBottom: Spacing.sm,
    gap: 4,
  },
  mockInputLabelSkeleton: {
    width: 40,
    height: 6,
    backgroundColor: "#CBD5E1",
    borderRadius: 3,
  },
  mockInputWrapper: {
    height: 32,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.sm,
  },
  mockInputTextSkeleton: {
    width: "60%",
    height: 6,
    backgroundColor: "#E2E8F0",
    borderRadius: 3,
  },
  mockCursor: {
    width: 1.5,
    height: 12,
    backgroundColor: "#FF9800",
    marginLeft: 2,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    position: "relative",
  },
  loadingContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    zIndex: 2,
  },
  loadingLogoContainer: {
    marginBottom: Spacing.xxl,
  },
  loadingLogoOuterRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(0, 184, 230, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(0, 184, 230, 0.15)",
  },
  loadingLogoInnerCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.medium,
  },
  loadingCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: Spacing.xl,
    width: "100%",
    alignItems: "center",
    ...Shadows.large,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 6,
  },
  loadingSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    fontWeight: "500",
    marginBottom: Spacing.xl,
  },
  progressBarBg: {
    width: "100%",
    height: 6,
    backgroundColor: Colors.divider,
    borderRadius: 3,
    marginBottom: Spacing.xl + 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  stepsList: {
    width: "100%",
    gap: Spacing.md,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  stepIconContainer: {
    width: 22,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  stepDotPending: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#D6DBDF",
  },
  stepTextPending: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "500",
  },
  stepTextActive: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: "700",
  },
  stepTextCompleted: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: "600",
  },
  decorCircleLarge: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(0, 184, 230, 0.04)",
    top: -60,
    right: -60,
    zIndex: 1,
  },
  decorCircleSmall: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(0, 184, 230, 0.05)",
    bottom: -30,
    left: -40,
    zIndex: 1,
  },
});
