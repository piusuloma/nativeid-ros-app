import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Screen, Stack, Text, Card, PageHeader } from '../../components/ui';
import { colors, spacing } from '../../theme';

interface Section {
  title: string;
  body: string;
}

const sections: Section[] = [
  {
    title: 'Service',
    body:
      'NativeID ROS is provided as a subscription service. Your subscription includes the cloud sync layer, offline-first mobile and tablet apps, the web operator console, and access to local Nigerian support. We aim for 99.9% uptime for the cloud sync; the apps themselves operate offline and do not require uptime to keep your restaurant running.',
  },
  {
    title: 'Your data',
    body:
      'Your menu, recipes, inventory counts, orders, and staff data belong to you. We hold this data in trust to operate the service. You can export a full copy at any time from More → Sync history → Export account. We do not sell, share, or use your data for advertising. Aggregate anonymized metrics may be used to improve product features.',
  },
  {
    title: 'Payment processing',
    body:
      'Card and mobile money payments are processed by our integrated providers (Paystack, Flutterwave, M-Pesa). You authorise NativeID to pass transaction data to these processors as required for payment to clear. Cash payments are recorded by your operators and are your responsibility to reconcile.',
  },
  {
    title: 'Cancellation',
    body:
      'You may cancel your subscription at any time from More → Billing. Your data remains accessible for 30 days after cancellation. After 30 days, data is permanently deleted unless you have an active export request.',
  },
  {
    title: 'Privacy',
    body:
      'We collect: account details (name, phone, email), operational data (orders, inventory, counts), and device telemetry (terminal identifiers, version info, crash reports). We do not collect customer-level data from your diners unless you explicitly enable customer accounts in the menu configuration. Biometric and photo data captured on clock-in is stored on the local terminal and is not transmitted to our servers unless required for an audit.',
  },
  {
    title: 'Disputes',
    body:
      'For disputes around inventory variances, transfers, or payment discrepancies, contact support via WhatsApp or email. Our team will review the audit trail and respond within one business day. Disputes are governed by the laws of the Federal Republic of Nigeria.',
  },
];

export const TermsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  return (
    <Screen maxWidth={760}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Terms & privacy"
          title="The legal bit"
          subtitle="Plain English version. The signed contract you executed at sign-up is the binding document."
          onBack={() => nav.goBack()}
        />
        <Card>
          <Stack gap="lg">
            {sections.map((s, i) => (
              <View key={s.title} style={[styles.section, i !== sections.length - 1 && styles.divider]}>
                <Stack gap="sm">
                  <Stack direction="row" align="center" gap="sm">
                    <View style={styles.icon}>
                      <Ionicons name="document-text-outline" size={16} color={colors.primary} />
                    </View>
                    <Text variant="h3">{s.title}</Text>
                  </Stack>
                  <Text variant="body" color={colors.textSecondary}>{s.body}</Text>
                </Stack>
              </View>
            ))}
          </Stack>
        </Card>
        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
            <Text variant="small" color={colors.textSecondary} style={{ flex: 1 }}>
              Last updated 1 March 2026. The full signed agreement is available on request from your account manager.
            </Text>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  section: {
    paddingBottom: spacing.lg,
  },
  divider: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
