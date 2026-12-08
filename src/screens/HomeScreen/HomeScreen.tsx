import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocationBanner } from '../../components/LocationBanner';
import { useLocationPermission } from '../../hooks/useLocationPermission';
import { TAB_BAR_HEIGHT, TAB_BAR_MIN_BOTTOM_OFFSET, type TabParamList } from '../../navigation/TabNavigator';
import { colors } from '../../theme/colors';
import { HomeConditionsCard, HomeConditionsLoadingCard } from './components/HomeConditionsCard';
import { HomeHeader } from './components/HomeHeader';
import { HomeRecommendation } from './components/HomeRecommendation';
import { HomePlannerCard } from './components/HomePlannerCard';
import { HomeSavedPlanCard } from './components/HomeSavedPlanCard';
import { useHomeConditions } from './hooks/useHomeConditions';
import { useHomeHeader } from './hooks/useHomeHeader';
import { useHomeRecommendation } from './hooks/useHomeRecommendation';
import { plansApi, type SavedPlan } from '../../services/plansApi';
import { useToast } from '../../contexts/ToastContext';

const CONTENT_BOTTOM_SPACING = 24;

export default function HomeScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const { showToast } = useToast();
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
  const [streakRefreshKey, setStreakRefreshKey] = useState(0);
  const [homePlan, setHomePlan] = useState<SavedPlan | null>(null);
  const [submittingPlan, setSubmittingPlan] = useState(false);
  const { data: homeHeader } = useHomeHeader(streakRefreshKey);
  const { data: recommendation } = useHomeRecommendation();
  const { data: conditions, isLoading: areConditionsLoading, error: conditionsError } = useHomeConditions();

  const tabBarClearance = Math.max(insets.bottom, TAB_BAR_MIN_BOTTOM_OFFSET) + TAB_BAR_HEIGHT;

  useFocusEffect(useCallback(() => {
    let active = true;
    plansApi.getHomePlan()
      .then((plan) => { if (active) setHomePlan(plan); })
      .catch(() => { if (active) setHomePlan(null); });
    return () => { active = false; };
  }, []));

  const needsConfirmation = Boolean(homePlan?.plannedDate && new Date(
    `${homePlan.plannedDate}T${homePlan.endTime}:00`,
  ).getTime() <= Date.now());

  const handlePlanConfirmation = async (completed: boolean) => {
    if (!homePlan || submittingPlan) return;
    setSubmittingPlan(true);
    try {
      await plansApi.completePlan(homePlan.id, completed);
      setHomePlan(null);
      if (completed) setStreakRefreshKey((key) => key + 1);
      showToast(completed ? 'Activity logged. Nice work!' : 'Plan marked as not completed.', completed ? 'success' : 'info');
    } catch {
      showToast('Could not save your answer. Please try again.', 'error');
    } finally {
      setSubmittingPlan(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <HomeHeader data={homeHeader} onAvatarPress={() => navigation.navigate('Profile')} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarClearance + CONTENT_BOTTOM_SPACING }]}
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        {locationStatus === 'granted' && location && recommendation ? <HomeRecommendation data={recommendation} /> : null}
        {locationStatus === 'granted' && location && conditions ? (
          <HomeConditionsCard data={conditions} />
        ) : locationStatus === 'granted' && (isLocationLoading || areConditionsLoading) ? (
          <HomeConditionsLoadingCard />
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
        {homePlan ? (
          <HomeSavedPlanCard
            isSubmitting={submittingPlan}
            needsConfirmation={needsConfirmation}
            onConfirm={handlePlanConfirmation}
            plan={homePlan}
            temperatureLabel={conditions ? `${Math.round(conditions.temperature)}°${conditions.temperatureUnit}` : undefined}
          />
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
});
