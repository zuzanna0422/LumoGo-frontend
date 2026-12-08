import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { t } from '../../../i18n';
import { colors } from '../../../theme/colors';
import type { HomeSavedPlanData } from '../../../types/home';

type HomeSavedPlanCardProps = {
  plan: HomeSavedPlanData;
  temperatureLabel?: string;
  needsConfirmation: boolean;
  isSubmitting: boolean;
  onConfirm: (completed: boolean) => void;
};

type ConditionProps = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  label: string;
  value: string;
};

function Condition({ icon, iconColor, label, value }: ConditionProps) {
  return (
    <View style={styles.condition}>
      <Ionicons color={iconColor} name={icon} size={23} />
      <View style={styles.conditionCopy}>
        <Text numberOfLines={1} style={styles.conditionLabel}>
          {label}
        </Text>
        <Text numberOfLines={1} style={styles.conditionValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

export function HomeSavedPlanCard({ plan, temperatureLabel, needsConfirmation, isSubmitting, onConfirm }: HomeSavedPlanCardProps) {
  return (
    <View
      accessible={!needsConfirmation}
      accessibilityLabel={`${plan.activityLabel}, ${plan.dateLabel}, ${plan.startTime} to ${plan.endTime}`}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{needsConfirmation ? 'Did you do it?' : t('home.savedPlan.title')}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{needsConfirmation ? 'Check-in' : t('home.savedPlan.status')}</Text>
        </View>
      </View>

      <View style={styles.planRow}>
        <View style={styles.activityIcon}>
          <Text style={styles.activityEmoji}>{plan.activityEmoji}</Text>
        </View>
        <View style={styles.planCopy}>
          <Text style={styles.activityLabel}>{plan.activityLabel}</Text>
          <Text style={styles.date}>{plan.dateLabel}</Text>
          <Text style={styles.time}>{plan.startTime} – {plan.endTime}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {needsConfirmation ? (
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            disabled={isSubmitting}
            onPress={() => onConfirm(false)}
            style={({ pressed }) => [styles.noButton, pressed && styles.pressed]}
          >
            <Text style={styles.noButtonText}>Not this time</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={isSubmitting}
            onPress={() => onConfirm(true)}
            style={({ pressed }) => [styles.yesButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.backgroundPrimary} name="checkmark" size={19} />
            <Text style={styles.yesButtonText}>{isSubmitting ? 'Saving…' : 'Yes, I did'}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.conditions}>
          <Condition
            icon="thermometer-outline"
            iconColor={colors.homeWarmAccent}
            label={temperatureLabel ?? '—'}
            value={t('home.savedPlan.temperature')}
          />
          <Condition
            icon="leaf-outline"
            iconColor={colors.conditionMetricAccent}
            label={t('home.savedPlan.wind')}
            value={t('home.savedPlan.windValue')}
          />
          <Condition
            icon="sparkles-outline"
            iconColor={colors.conditionGood}
            label={t('home.savedPlan.airQuality')}
            value={t('home.savedPlan.airQualityValue')}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundPrimary,
    borderRadius: 28,
    elevation: 5,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 18,
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 27,
  },
  badge: {
    backgroundColor: colors.conditionGoodBackground,
    borderColor: colors.conditionGoodBorder,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  badgeText: {
    color: colors.primaryDefault,
    fontSize: 13,
    fontWeight: '700',
  },
  planRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 14,
  },
  activityIcon: {
    alignItems: 'center',
    backgroundColor: colors.homeWarmLight,
    borderRadius: 32,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  activityEmoji: {
    fontSize: 29,
  },
  planCopy: {
    flex: 1,
    marginLeft: 18,
  },
  activityLabel: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 24,
  },
  date: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 20,
    marginTop: 3,
  },
  time: {
    color: colors.primaryDefault,
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 31,
    marginTop: 4,
  },
  divider: {
    backgroundColor: colors.homeMetricBackground,
    height: 1,
    marginVertical: 14,
  },
  conditions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  condition: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    minWidth: 0,
  },
  conditionCopy: {
    flex: 1,
    marginLeft: 6,
    minWidth: 0,
  },
  conditionLabel: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  conditionValue: {
    color: colors.textMuted,
    fontSize: 10,
    lineHeight: 14,
  },
  actions: { flexDirection: 'row', gap: 10 },
  noButton: { alignItems: 'center', borderColor: colors.conditionCardBorder, borderRadius: 22, borderWidth: 1, flex: 1, height: 46, justifyContent: 'center' },
  noButtonText: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
  yesButton: { alignItems: 'center', backgroundColor: colors.primaryDefault, borderRadius: 22, flex: 1, flexDirection: 'row', gap: 6, height: 46, justifyContent: 'center' },
  yesButtonText: { color: colors.backgroundPrimary, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});
