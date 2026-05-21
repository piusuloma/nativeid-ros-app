import React from 'react';
import { View } from 'react-native';
import { colors, spacing } from '../../theme';

export const Divider: React.FC<{ vertical?: boolean; gap?: number }> = ({
  vertical,
  gap = spacing.md,
}) =>
  vertical ? (
    <View
      style={{
        width: 1,
        alignSelf: 'stretch',
        backgroundColor: colors.border,
        marginHorizontal: gap,
      }}
    />
  ) : (
    <View
      style={{
        height: 1,
        backgroundColor: colors.border,
        marginVertical: gap,
      }}
    />
  );
