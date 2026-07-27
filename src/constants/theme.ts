/**
 * Design System: Soft UI Palette with Visual-First Approach
 * Colors, typography, spacing, and component styles
 */

export const Colors = {
  // Background
  background: "#F4F7FB", // Soft blue-gray application background
  white: "#FFFFFF",

  // Primary & Interaction
  primary: "#00B8E6", // Vibrant cyan for main interactions
  primaryLight: "#E0F7FF",
  primaryDark: "#0096C7",

  // Status Colors
  success: "#4CAF50", // Green for paid/success
  error: "#D32F2F", // Red for debt/errors
  warning: "#FF9800", // Orange for warnings/pending
  info: "#2196F3", // Blue for information

  // Semantic
  debt: "#D32F2F",
  paid: "#4CAF50",
  pending: "#FF9800",

  // Text
  text: "#2C3E50", // Dark text
  textSecondary: "#7F8C8D", // Secondary text
  textLight: "#FFFFFF",

  // Borders & Dividers
  border: "#E4E9F2", // Light border
  divider: "#ECF0F5",

  // Shadows (as colors for overlay effects)
  shadowColor: "#000000",
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const Typography = {
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
    lineHeight: 34,
  },
  heading: {
    fontSize: 22,
    fontWeight: "600" as const,
    lineHeight: 28,
  },
  subheading: {
    fontSize: 16,
    fontWeight: "600" as const,
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    fontWeight: "400" as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: "400" as const,
    lineHeight: 16,
  },
  small: {
    fontSize: 11,
    fontWeight: "400" as const,
    lineHeight: 14,
  },
};

export const Shadows = {
  small: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  medium: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  large: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const Components = {
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.small,
  },
  button: {
    height: 48,
    borderRadius: BorderRadius.lg,
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  input: {
    height: 48,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    fontSize: Typography.body.fontSize,
  },
};
