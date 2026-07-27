import { Stack } from "expo-router";

export default function BeneficiaireDetailsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown : false,
        headerBackVisible: true,
        headerTitleAlign: "left",
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Détails Bénéficiaire",
        }}
      />
    </Stack>
  );
}
