import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { cardShadow, radius, spacing } from '../theme';

/** A single pulsing placeholder block. */
export function SkeletonBlock({
  width,
  height,
  radiusValue = radius.sm,
  style,
}: {
  width: DimensionValue;
  height: number;
  radiusValue?: number;
  style?: object;
}) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width, height, borderRadius: radiusValue, backgroundColor: colors.skeleton, opacity }, style]}
    />
  );
}

/** Placeholder that matches the shape of a PostCard while the feed loads. */
function SkeletonCardBase() {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, cardShadow(colors)]}>
      <View style={styles.row}>
        <SkeletonBlock width={40} height={40} radiusValue={20} />
        <View style={styles.rowText}>
          <SkeletonBlock width="45%" height={12} />
          <SkeletonBlock width="25%" height={10} style={styles.gapTop} />
        </View>
      </View>
      <SkeletonBlock width="92%" height={12} style={styles.gapTop} />
      <SkeletonBlock width="70%" height={12} style={styles.gapTop} />
      <SkeletonBlock width="100%" height={160} radiusValue={radius.md} style={styles.gapTop} />
      <View style={[styles.row, styles.gapTop]}>
        <SkeletonBlock width={54} height={14} />
        <SkeletonBlock width={54} height={14} />
      </View>
    </View>
  );
}

export const SkeletonCard = React.memo(SkeletonCardBase);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowText: { flex: 1 },
  gapTop: { marginTop: spacing.sm },
});
