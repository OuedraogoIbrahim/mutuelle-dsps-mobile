import { useAuth } from "@/src/contexts/AuthContext";
import { storage } from "@/src/utils/storage";
import { router } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { isLoading, isSignedIn } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    const checkNavigation = async () => {
      try {
        const onboardingCompleted = await storage.getOnboardingCompleted();
        if (!onboardingCompleted) {
          router.replace("/onboarding");
        } else if (isSignedIn) {
          router.replace("/(tabs)/beneficiaires");
        } else {
          router.replace("/(auth)/login");
        }
      } catch (error) {
        // Fallback safely to login if storage read fails
        router.replace("/(auth)/login");
      }
    };

    checkNavigation();
  }, [isLoading, isSignedIn]);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F4F7FB",
      }}
    >
      <ActivityIndicator size="large" color="#00B8E6" />
    </View>
  );
}
