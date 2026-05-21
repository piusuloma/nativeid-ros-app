import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  ViewStyle,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, layout } from '../../theme';

export interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  contentStyle?: ViewStyle;
  background?: string;
  centered?: boolean;
  maxWidth?: number;
}

export const Screen: React.FC<ScreenProps> = ({
  children,
  scroll = true,
  padded = true,
  contentStyle,
  background = colors.surfaceMuted,
  centered = false,
  maxWidth,
}) => {
  const insets = useSafeAreaInsets();

  const inner = (
    <View
      style={[
        styles.inner,
        padded && { padding: spacing.lg },
        centered && { alignItems: 'center', justifyContent: 'center', flex: 1 },
        maxWidth ? { maxWidth, width: '100%', alignSelf: 'center' } : null,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: background }]} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {scroll ? (
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              { flexGrow: 1, paddingBottom: spacing.xxl + insets.bottom },
            ]}
          >
            {inner}
          </ScrollView>
        ) : (
          inner
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: { flex: 1, gap: spacing.lg },
});
