import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { View, Pressable, StyleSheet, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { colors, radius, spacing } from '../../theme';

type ToastTone = 'success' | 'info' | 'warning' | 'danger';

interface ToastEntry {
  id: string;
  message: string;
  tone: ToastTone;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  show: (
    message: string,
    opts?: { tone?: ToastTone; actionLabel?: string; onAction?: () => void; durationMs?: number }
  ) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const toneStyle = (tone: ToastTone) => {
  switch (tone) {
    case 'success':
      return { bg: colors.success, icon: 'checkmark-circle' as const };
    case 'warning':
      return { bg: colors.warning, icon: 'warning' as const };
    case 'danger':
      return { bg: colors.danger, icon: 'alert-circle' as const };
    case 'info':
    default:
      return { bg: colors.primary, icon: 'information-circle' as const };
  }
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState<ToastEntry[]>([]);
  const anim = useRef(new Animated.Value(0)).current;
  const active = queue[0];

  useEffect(() => {
    if (!active) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
    const id = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
        setQueue((q) => q.slice(1));
      });
    }, 2800);
    return () => clearTimeout(id);
  }, [active?.id]);

  const show: ToastContextValue['show'] = useCallback((message, opts = {}) => {
    setQueue((q) => [
      ...q,
      {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message,
        tone: opts.tone ?? 'info',
        actionLabel: opts.actionLabel,
        onAction: opts.onAction,
      },
    ]);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <View pointerEvents="box-none" style={styles.host}>
        {active ? (
          <Animated.View
            style={[
              styles.toast,
              {
                backgroundColor: toneStyle(active.tone).bg,
                transform: [
                  {
                    translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }),
                  },
                ],
                opacity: anim,
              },
            ]}
          >
            <Ionicons name={toneStyle(active.tone).icon} size={20} color="#FFF" />
            <Text variant="bodyStrong" color="#FFF" style={{ flex: 1 }}>
              {active.message}
            </Text>
            {active.actionLabel && active.onAction ? (
              <Pressable
                onPress={() => {
                  active.onAction?.();
                  setQueue((q) => q.slice(1));
                }}
                hitSlop={8}
              >
                <Text variant="bodyStrong" color="#FFF">
                  {active.actionLabel}
                </Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => setQueue((q) => q.slice(1))} hitSlop={8}>
              <Ionicons name="close" size={18} color="#FFFFFFCC" />
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
    ...(Platform.OS === 'web' ? { pointerEvents: 'box-none' as any } : {}),
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    maxWidth: 600,
    shadowColor: 'rgba(0,0,0,0.25)',
    shadowOpacity: 1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
