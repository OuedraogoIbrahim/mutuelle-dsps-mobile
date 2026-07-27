import { DebugConsole } from "@/src/components/DebugConsole";
import { AuthProvider, useAuth } from "@/src/contexts/AuthContext";
import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

function RootLayoutNav() {
  const { isLoading, isSignedIn, checkAuth } = useAuth();

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="onboarding"
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="(auth)"
        options={{ gestureEnabled: false }}
        redirect={isSignedIn}
      />
      <Stack.Screen
        name="(tabs)"
        options={{ gestureEnabled: false }}
        redirect={!isSignedIn}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
      {__DEV__ && <DebugConsole />}
    </AuthProvider>
  );
}
