import { router } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
} from "@/src/constants/theme";

export default function RegisterScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez-nous</Text>
        </View>

        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            Formulaire d'inscription - À implémenter
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.xxl,
  },
  backButton: {
    marginBottom: Spacing.lg,
  },
  backButtonText: {
    fontSize: Typography.body.fontSize,
    fontWeight: "600",
    color: Colors.primary,
  },
  title: {
    fontSize: Typography.title.fontSize,
    fontWeight: "bold",
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.body.fontSize,
    color: Colors.textSecondary,
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    backgroundColor: Colors.divider,
    borderRadius: BorderRadius.lg,
  },
  placeholderText: {
    fontSize: Typography.body.fontSize,
    color: Colors.textSecondary,
  },
});
