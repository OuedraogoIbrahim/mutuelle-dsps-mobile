import { Colors } from "@/src/constants/theme";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");
const TAB_BAR_WIDTH = width - 32;
const TAB_COUNT = 3;
const TAB_WIDTH = TAB_BAR_WIDTH / TAB_COUNT;

export function CustomTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: state.index * TAB_WIDTH,
      useNativeDriver: true,
      tension: 60,
      friction: 10,
    }).start();
  }, [state.index]);

  return (
    <View style={styles.wrapper}>
      <View style={[styles.container, { backgroundColor: Colors.white }]}>
        {/* Indicateur "Boule" animé - Pilule flottante */}
        <Animated.View
          style={[
            styles.activeIndicator,
            {
              transform: [{ translateX: slideAnim }],
              width: TAB_WIDTH,
            },
          ]}
        >
          <View
            style={[
              styles.indicatorCircle,
              { backgroundColor: Colors.primary },
            ]}
          />
        </Animated.View>

        {state.routes.map((route, index) => {
          const options = descriptors[route.key].options as any;

          if (options.href === null) {
            return null;
          }

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: route.key,
            });
          };

          // Sélection des icônes selon la route
          let iconName = "account-multiple";
          if (route.name === "beneficiaires") iconName = "account-multiple";
          else if (route.name === "historique") iconName = "history";
          else if (route.name === "add-beneficiaire") iconName = "plus-circle";

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tabItem}
            >
              <MaterialCommunityIcons
                name={iconName as any}
                color={isFocused ? Colors.white : Colors.textSecondary}
                size={24}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flexDirection: "row",
    height: 64,
    borderRadius: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
    width: TAB_BAR_WIDTH,
    position: "relative",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E9F2",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    height: "100%",
  },
  activeIndicator: {
    position: "absolute",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 0,
  },
  indicatorCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
});
