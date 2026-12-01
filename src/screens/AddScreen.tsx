import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT, TAB_BAR_MIN_BOTTOM_OFFSET, type TabParamList } from '../navigation/TabNavigator';
import { activitiesApi } from '../services/activitiesApi';
import { useToast } from '../contexts/ToastContext';
import { errorMessage } from '../api/client';
import { colors } from '../theme/colors';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const lumoImage = require('../../assets/icons/lumo-success.png');
const activities: Array<{ id: string; label: string; icon: IconName }> = [
  { id: 'walking', label: 'Walking', icon: 'walk-outline' },
  { id: 'running', label: 'Running', icon: 'fitness-outline' },
  { id: 'cycling', label: 'Cycling', icon: 'bicycle-outline' },
  { id: 'gardening', label: 'Gardening', icon: 'leaf-outline' },
  { id: 'dogWalk', label: 'Dog walk', icon: 'paw-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];
const durations = [15, 30, 45, 60] as const;
type DayOption = 'today' | 'yesterday';

function dateFor(day: DayOption) {
  const date = new Date();
  if (day === 'yesterday') date.setDate(date.getDate() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function AddScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const [activityId, setActivityId] = useState<string | null>(null);
  const [day, setDay] = useState<DayOption>('today');
  const [duration, setDuration] = useState<number>(30);
  const [saving, setSaving] = useState(false);
  const selectedActivity = useMemo(() => activities.find((item) => item.id === activityId), [activityId]);
  const tabBarClearance = Math.max(insets.bottom, TAB_BAR_MIN_BOTTOM_OFFSET) + TAB_BAR_HEIGHT;

  const handleSave = async () => {
    if (!selectedActivity || saving) return;
    setSaving(true);
    try {
      const result = await activitiesApi.log({ activityType: selectedActivity.id,
        activityLabel: selectedActivity.label, durationMinutes: duration, activityDate: dateFor(day) });
      showToast(result.countedToday
        ? `Activity logged · ${result.currentStreakDays} day streak`
        : 'Activity logged for an already active day.', 'success');
      setActivityId(null); setDay('today'); setDuration(30);
      navigation.navigate('Home');
    } catch (error) {
      showToast(errorMessage(error), 'error');
    } finally { setSaving(false); }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabBarClearance + 28 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Log your activity</Text>
            <Text style={styles.subtitle}>A little movement keeps your Lumo streak glowing.</Text>
          </View>
          <View style={styles.headerIcon}>
            <Image accessibilityIgnoresInvertColors resizeMode="contain" source={lumoImage} style={styles.headerLumo} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>What did you do?</Text>
          <View style={styles.activityGrid}>
            {activities.map((activity) => {
              const selected = activity.id === activityId;
              return (
                <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} key={activity.id}
                  onPress={() => setActivityId(activity.id)}
                  style={({ pressed }) => [styles.activityTile, selected && styles.activityTileSelected, pressed && styles.pressed]}>
                  <View style={[styles.activityIcon, selected && styles.activityIconSelected]}>
                    <Ionicons color={colors.primaryDefault} name={activity.icon} size={23} />
                  </View>
                  <Text numberOfLines={1} style={[styles.activityLabel, selected && styles.activityLabelSelected]}>{activity.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>When?</Text>
          <View style={styles.segmentedControl}>
            {(['today', 'yesterday'] as const).map((option) => (
              <Pressable accessibilityRole="radio" accessibilityState={{ checked: day === option }} key={option}
                onPress={() => setDay(option)} style={[styles.segment, day === option && styles.segmentSelected]}>
                <Text style={[styles.segmentText, day === option && styles.segmentTextSelected]}>{option === 'today' ? 'Today' : 'Yesterday'}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.sectionDivider} />
          <Text style={styles.sectionTitle}>How long?</Text>
          <View style={styles.durationRow}>
            {durations.map((option) => (
              <Pressable accessibilityRole="radio" accessibilityState={{ checked: duration === option }} key={option}
                onPress={() => setDuration(option)} style={[styles.duration, duration === option && styles.durationSelected]}>
                <Text style={[styles.durationValue, duration === option && styles.durationValueSelected]}>{option}</Text>
                <Text style={[styles.durationUnit, duration === option && styles.durationUnitSelected]}>min</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable accessibilityRole="button" accessibilityState={{ disabled: !selectedActivity || saving }}
          disabled={!selectedActivity || saving} onPress={handleSave}
          style={({ pressed }) => [styles.saveButton, (!selectedActivity || saving) && styles.saveButtonDisabled, pressed && styles.pressed]}>
          <Text style={[styles.saveButtonText, (!selectedActivity || saving) && styles.saveButtonTextDisabled]}>{saving ? 'Saving…' : 'Log activity'}</Text>
          <Ionicons color={selectedActivity && !saving ? colors.primaryDefault : colors.secondaryDefault} name="arrow-forward" size={20} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { backgroundColor: colors.homeBackground, flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18, paddingHorizontal: 4 },
  headerCopy: { flex: 1, paddingRight: 16 },
  title: { color: colors.backgroundPrimary, fontSize: 27, fontWeight: '800', letterSpacing: -0.6, lineHeight: 32 },
  headerIcon: { alignItems: 'center', backgroundColor: colors.backgroundPrimary, borderColor: colors.conditionGoodBorder, borderRadius: 28, borderWidth: 1.5, elevation: 3, height: 56, justifyContent: 'center', overflow: 'hidden', shadowColor: colors.textPrimary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 4, width: 56 },
  headerLumo: { height: 55, marginTop: 5, width: 55 },
  subtitle: { color: 'rgba(255, 255, 255, 0.78)', fontSize: 15, fontWeight: '600', lineHeight: 20, marginTop: 4 },
  card: { backgroundColor: colors.backgroundPrimary, borderRadius: 28, elevation: 5, marginBottom: 14, padding: 18, shadowColor: colors.textPrimary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.16, shadowRadius: 5 },
  sectionTitle: { color: colors.textPrimary, fontSize: 17, fontWeight: '700', lineHeight: 22, marginBottom: 12 },
  activityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  activityTile: { alignItems: 'center', backgroundColor: colors.conditionMetricBackground, borderColor: colors.conditionMetricBorder, borderRadius: 20, borderWidth: 1, flexDirection: 'row', minHeight: 58, paddingHorizontal: 10, width: '48%' },
  activityTileSelected: { backgroundColor: colors.homeBackground, borderColor: colors.homeBackground },
  activityIcon: { alignItems: 'center', backgroundColor: colors.backgroundPrimary, borderRadius: 16, height: 34, justifyContent: 'center', width: 34 },
  activityIconSelected: { backgroundColor: colors.backgroundPrimary },
  activityLabel: { color: colors.textPrimary, flex: 1, fontSize: 13, fontWeight: '600', marginLeft: 8 },
  activityLabelSelected: { color: colors.backgroundPrimary, fontWeight: '800' },
  segmentedControl: { backgroundColor: colors.homeMetricBackground, borderRadius: 20, flexDirection: 'row', padding: 4 },
  segment: { alignItems: 'center', borderRadius: 16, flex: 1, height: 40, justifyContent: 'center' },
  segmentSelected: { backgroundColor: colors.homeBackground },
  segmentText: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
  segmentTextSelected: { color: colors.backgroundPrimary, fontWeight: '800' },
  sectionDivider: { backgroundColor: colors.homeMetricBackground, height: StyleSheet.hairlineWidth, marginVertical: 18 },
  durationRow: { flexDirection: 'row', gap: 8 },
  duration: { alignItems: 'center', borderColor: colors.homeMetricBackground, borderRadius: 18, borderWidth: 1, flex: 1, height: 58, justifyContent: 'center' },
  durationSelected: { backgroundColor: colors.homeWarmLight, borderColor: colors.homeWarmAccent },
  durationValue: { color: colors.textPrimary, fontSize: 16, fontWeight: '800' },
  durationValueSelected: { color: colors.homeWarmDark },
  durationUnit: { color: colors.textMuted, fontSize: 10 },
  durationUnitSelected: { color: colors.homeWarmDark },
  saveButton: { alignItems: 'center', backgroundColor: colors.backgroundPrimary, borderRadius: 28, elevation: 4, flexDirection: 'row', gap: 8, height: 56, justifyContent: 'center', marginTop: 2, shadowColor: colors.textPrimary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.14, shadowRadius: 5 },
  saveButtonDisabled: { backgroundColor: colors.secondaryLight },
  saveButtonText: { color: colors.primaryDefault, fontSize: 16, fontWeight: '800' },
  saveButtonTextDisabled: { color: colors.secondaryDefault },
  pressed: { opacity: 0.72 },
});
