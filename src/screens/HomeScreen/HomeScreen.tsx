import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocationBanner } from '../../components/LocationBanner';
import { useLocationPermission } from '../../hooks/useLocationPermission';
import { TAB_BAR_HEIGHT, TAB_BAR_MIN_BOTTOM_OFFSET, type TabParamList } from '../../navigation/TabNavigator';
import { colors } from '../../theme/colors';
import { HomeConditionsCard } from './components/HomeConditionsCard';
import { HomeHeader } from './components/HomeHeader';
import { HomeRecommendation } from './components/HomeRecommendation';
import { HomePlannerCard } from './components/HomePlannerCard';
import { HomeSavedPlanCard } from './components/HomeSavedPlanCard';
import { useHomeConditions } from './hooks/useHomeConditions';
import { useHomeHeader } from './hooks/useHomeHeader';
import { useHomeRecommendation } from './hooks/useHomeRecommendation';

const CONTENT_BOTTOM_SPACING = 24;

export default function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const route = useRoute<RouteProp<TabParamList, 'Home'>>();
  const insets = useSafeAreaInsets();
  const {
    status: locationStatus,
    location,
    isLoading: isLocationLoading,
    error: locationError,
    request: requestLocation,
    refresh: refreshLocation,
    openSettings,
  } = useLocationPermission();
  const { data: homeHeader } = useHomeHeader();
  const { data: recommendation } = useHomeRecommendation();
  const { data: conditions, isLoading: areConditionsLoading, error: conditionsError } = useHomeConditions();

  const tabBarClearance = Math.max(insets.bottom, TAB_BAR_MIN_BOTTOM_OFFSET) + TAB_BAR_HEIGHT;

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <HomeHeader data={homeHeader} onAvatarPress={() => navigation.navigate('Profile')} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarClearance + CONTENT_BOTTOM_SPACING }]}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        {locationStatus === 'granted' && location ? <HomeRecommendation data={recommendation} /> : null}
        {locationStatus === 'granted' && location && conditions ? (
          <HomeConditionsCard data={conditions} />
        ) : locationStatus === 'granted' && (isLocationLoading || areConditionsLoading) ? (
          <View style={styles.statusContainer}>
            <ActivityIndicator color={colors.primaryDefault} />
            <Text style={styles.statusText}>Finding your local weather…</Text>
          </View>
        ) : locationStatus === 'granted' && (locationError || conditionsError || !location) ? (
          <LocationBanner
            buttonLabel="Try again"
            message="We couldn't determine your location. Check that location services are on and try again."
            onPress={refreshLocation}
            title="Location unavailable"
          />
        ) : (
          <LocationBanner
            message="Allow location access to see current weather conditions in your area."
            onPress={locationStatus === 'denied' ? openSettings : requestLocation}
            title="Unlock current conditions"
          />
        )}
        {route.params?.savedPlan ? (
          <HomeSavedPlanCard plan={route.params.savedPlan} />
        ) : (
          <HomePlannerCard onPress={() => navigation.navigate('Chat')} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.backgroundPrimary,
  },
  scrollView: {
    backgroundColor: colors.homeBackground,
  },
  content: {
    backgroundColor: colors.homeBackground,
    flexGrow: 1,
  },
  statusContainer: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 28,
  },
  statusText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
