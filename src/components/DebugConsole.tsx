import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface LogEntry {
  id: string;
  message: string;
  timestamp: string;
  type: "log" | "error" | "warn";
}

let logStore: LogEntry[] = [];

export const addLog = (
  message: string,
  type: "log" | "error" | "warn" = "log",
) => {
  const entry: LogEntry = {
    id: Date.now().toString(),
    message: typeof message === "string" ? message : JSON.stringify(message),
    timestamp: new Date().toLocaleTimeString(),
    type,
  };
  logStore.unshift(entry);
  if (logStore.length > 50) logStore.pop(); // Garder seulement 50 logs
};

export const DebugConsole: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Intercepter les console.log
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    console.log = (...args) => {
      const message = args
        .map((arg) =>
          typeof arg === "object" ? JSON.stringify(arg) : String(arg),
        )
        .join(" ");
      addLog(message, "log");
      setLogs([...logStore]);
      originalLog(...args);
    };

    console.error = (...args) => {
      const message = args
        .map((arg) =>
          typeof arg === "object" ? JSON.stringify(arg) : String(arg),
        )
        .join(" ");
      addLog(message, "error");
      setLogs([...logStore]);
      originalError(...args);
    };

    console.warn = (...args) => {
      const message = args
        .map((arg) =>
          typeof arg === "object" ? JSON.stringify(arg) : String(arg),
        )
        .join(" ");
      addLog(message, "warn");
      setLogs([...logStore]);
      originalWarn(...args);
    };

    return () => {
      console.log = originalLog;
      console.error = originalError;
      console.warn = originalWarn;
    };
  }, []);

  if (!isOpen) {
    return (
      <TouchableOpacity style={styles.fab} onPress={() => setIsOpen(true)}>
        <MaterialCommunityIcons name="bug" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🐛 Debug Console</Text>
        <TouchableOpacity onPress={() => setIsOpen(false)}>
          <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.logContainer}
        showsVerticalScrollIndicator={false}
      >
        {logs.map((log) => (
          <View key={log.id} style={styles.logEntry}>
            <Text
              style={[
                styles.logText,
                log.type === "error" && styles.errorText,
                log.type === "warn" && styles.warnText,
              ]}
            >
              {log.timestamp} {log.message}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#FF5722",
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    elevation: 5,
  },
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "#1E1E1E",
    zIndex: 999,
    elevation: 10,
  },
  header: {
    backgroundColor: "#252525",
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  logContainer: {
    flex: 1,
    padding: 8,
  },
  logEntry: {
    marginBottom: 4,
  },
  logText: {
    color: "#0F0",
    fontSize: 11,
    fontFamily: "monospace",
  },
  errorText: {
    color: "#FF6B6B",
  },
  warnText: {
    color: "#FFB800",
  },
});
