import { Tabs } from 'expo-router';
import { AppTabBar } from '@/components/layout';
import { TABS } from '@/features/navigation/tabs';

/**
 * One tab bar for a guest and for all three roles. What changes with the role
 * is what a tab shows, not which tabs exist — see features/navigation/tabs.ts.
 * The bar itself is drawn by AppTabBar, so its look lives in one component.
 */
export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <AppTabBar {...props} />}>
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}
