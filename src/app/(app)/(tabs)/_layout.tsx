import { Tabs } from "expo-router";

import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon-data";
import { colors, fonts } from "@/theme/tokens";

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Home", icon: "house" },
  { name: "doctors", title: "Doctors", icon: "stethoscope" },
  { name: "labs", title: "Labs", icon: "flask-conical" },
  { name: "stores", title: "Stores", icon: "store" },
  { name: "menu", title: "Menu", icon: "menu" },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line },
        sceneStyle: { backgroundColor: colors.canvas },
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused }) => (
              <Icon name={icon} size={23} color={focused ? colors.blue : colors.muted} fill={focused && icon !== "menu" ? colors.bubble : "none"} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
