import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onRetry,
  onDismiss,
}) => {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <MaterialCommunityIcons
          name="alert-circle"
          size={24}
          color="#D32F2F"
          style={styles.icon}
        />
        <View style={styles.textContainer}>
          <Text style={styles.title}>Une erreur s'est produite</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        {onRetry && (
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <MaterialCommunityIcons name="reload" size={18} color="#1976D2" />
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.closeButton} onPress={handleDismiss}>
          <MaterialCommunityIcons name="close" size={20} color="#666666" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: "#FFEBEE",
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#D32F2F",
    padding: 16,
  },
  content: {
    flexDirection: "row",
    marginBottom: 12,
  },
  icon: {
    marginRight: 12,
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#D32F2F",
    marginBottom: 4,
  },
  message: {
    fontSize: 13,
    color: "#B71C1C",
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 8,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#E3F2FD",
    borderRadius: 6,
    gap: 6,
  },
  retryText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1976D2",
  },
  closeButton: {
    padding: 4,
  },
});
