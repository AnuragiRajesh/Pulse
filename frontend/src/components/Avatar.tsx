import React, { memo } from 'react';
import { StyleProp, Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { avatarColor, initialOf } from '../utils/avatar';

type Props = {
  username: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Initial-based circular avatar. The color is stable per username. */
function AvatarBase({ username, size = 40, style }: Props) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: avatarColor(username),
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}>
      <Text style={{ color: colors.onPrimary, fontSize: Math.round(size * 0.42), fontWeight: '700' }}>
        {initialOf(username)}
      </Text>
    </View>
  );
}

export const Avatar = memo(AvatarBase);
