import { Tabs } from "expo-router";
import { CustomTabBar } from "@/components/CustomTabBar";
import { Colors, Spacing, Typography } from "@/src/constants/theme";
import { LogOut } from "lucide-react-native";
import { TouchableOpacity } from "react-native";
import React from "react";

// Variable globale pour stocker la ref du callback logout
let logoutCallback: (() => void) | null = null;

export const setLogoutCallback = (callback: () => void) => {
  logoutCallback = callback;
};

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        headerTitleAlign: "left",
        headerStyle: {
          backgroundColor: Colors.white,
          borderBottomWidth: 1,
          borderBottomColor: Colors.border,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTitleStyle: {
          fontSize: Typography.heading.fontSize,
          fontWeight: "700",
          color: Colors.text,
        },
        headerTintColor: Colors.text,
        headerRight: () => (
          <TouchableOpacity
            onPress={() => logoutCallback?.()}
            style={{
              marginRight: Spacing.lg,
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: "rgba(211, 47, 47, 0.08)",
              borderWidth: 1,
              borderColor: "rgba(211, 47, 47, 0.15)",
              justifyContent: "center",
              alignItems: "center",
            }}
            activeOpacity={0.7}
          >
            <LogOut size={16} color={Colors.error} />
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="beneficiaires"
        options={{
          title: "Bénéficiaires",
        }}
      />
      <Tabs.Screen
        name="historique"
        options={{
          title: "Historique",
        }}
      />
      <Tabs.Screen
        name="add-beneficiaire"
        options={{
          title: "Ajouter Bénéficiaire",
        }}
      />
    </Tabs>
  );
}
