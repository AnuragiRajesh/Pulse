import React, { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { radius, spacing, typography } from '../theme';
import { FeedSort } from '../types';

const OPTIONS: { key: FeedSort; label: string }[] = [
  { key: 'latest', label: 'All Posts' },
  { key: 'liked', label: 'Most Liked' },
  { key: 'commented', label: 'Most Commented' },
];

type Props = {
  value: FeedSort;
  onChange: (sort: FeedSort) => void;
};

/** Horizontally scrollable feed filter chips. Sorting is done on the server. */
function FilterChipsBase({ value, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}>
      {OPTIONS.map((option) => {
        const active = option.key === value;
        return (
          <Pressable
            key={option.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.key)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.surface,
                borderColor: active ? colors.primary : colors.border,
              },
              pressed ? { opacity: 0.85 } : null,
            ]}>
            <Text style={[styles.label, { color: active ? colors.onPrimary : colors.textSecondary }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -spacing.lg },
  row: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  label: { ...typography.caption, fontSize: 13 },
});

export const FilterChips = memo(FilterChipsBase);
