import React from 'react';
import { View, Pressable, StyleSheet, Linking, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  Screen,
  Stack,
  Text,
  Card,
  Button,
  PageHeader,
  Badge,
  useToast,
} from '../../components/ui';
import { colors, spacing, radius } from '../../theme';

const SUPPORT_PHONE = '+2348001234567';
const SUPPORT_EMAIL = 'help@nativeid.ng';

const faqs: { q: string; a: string }[] = [
  {
    q: 'How does variance detection know what should have been used?',
    a: 'Every menu item has a recipe — a list of ingredients with quantities. When a paid order rings up, the system multiplies the recipe by the quantity sold and deducts that from inventory. Variance = physical count − this expected remaining.',
  },
  {
    q: 'What happens if my internet goes off mid-shift?',
    a: 'Everything keeps working. Orders, payments, inventory counts — all stored locally on the terminal. When connection returns we sync automatically. You can confirm offline mode in More → Sync toggle.',
  },
  {
    q: 'Can I import my existing menu from another POS?',
    a: 'Yes — More → Bulk import menu. Paste from a spreadsheet or upload a CSV. Same for inventory items.',
  },
  {
    q: 'Why is one cashier’s variance higher than another’s?',
    a: 'Tap any variance from the Home dashboard → Investigate. We map every variance to the shift, the staff on duty, and the likely cause (over-pouring, portioning drift, etc).',
  },
  {
    q: 'How do I split a bill?',
    a: 'In the cart, tap Charge. The Payment screen has a Split tender option — you can charge part to cash and part to card.',
  },
];

export const SupportScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const toast = useToast();

  const openWhatsApp = async () => {
    const url = `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, '')}`;
    if (Platform.OS === 'web') {
      window.open(url, '_blank');
      return;
    }
    const ok = await Linking.canOpenURL(url);
    if (ok) Linking.openURL(url);
    else toast.show('WhatsApp is not installed on this device', { tone: 'warning' });
  };

  const openEmail = async () => {
    const url = `mailto:${SUPPORT_EMAIL}?subject=NativeID%20ROS%20support`;
    if (Platform.OS === 'web') {
      window.location.href = url;
      return;
    }
    Linking.openURL(url);
  };

  return (
    <Screen maxWidth={840}>
      <Stack gap="lg">
        <PageHeader
          eyebrow="More · Support"
          title="We’re a phone call away"
          subtitle="Local Nigerian team. Average response under 5 minutes during operating hours."
          onBack={() => nav.goBack()}
        />

        <Stack direction="row" gap="md" wrap>
          <Pressable onPress={openWhatsApp} style={{ flex: 1, minWidth: 280 }}>
            <Card elevation="medium" tone="success">
              <Stack gap="md">
                <Stack direction="row" align="center" gap="md">
                  <View style={[styles.icon, { backgroundColor: colors.success }]}>
                    <Ionicons name="logo-whatsapp" size={22} color="#FFF" />
                  </View>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="h3">WhatsApp</Text>
                    <Text variant="small" color={colors.textSecondary}>{SUPPORT_PHONE}</Text>
                  </Stack>
                  <Badge label="Online · 09:00–22:00" tone="success" dot />
                </Stack>
                <Text variant="body" color={colors.textSecondary}>
                  Fastest channel. Send a screenshot, voice note, or video — we’ll reply in under 5 minutes.
                </Text>
                <Button
                  title="Message us on WhatsApp"
                  onPress={openWhatsApp}
                  fullWidth
                  leftIcon={<Ionicons name="logo-whatsapp" size={16} color="#FFF" />}
                />
              </Stack>
            </Card>
          </Pressable>

          <Pressable onPress={openEmail} style={{ flex: 1, minWidth: 280 }}>
            <Card elevation="low">
              <Stack gap="md">
                <Stack direction="row" align="center" gap="md">
                  <View style={[styles.icon, { backgroundColor: colors.primaryLight }]}>
                    <Ionicons name="mail-outline" size={22} color={colors.primary} />
                  </View>
                  <Stack gap="xs" style={{ flex: 1 }}>
                    <Text variant="h3">Email</Text>
                    <Text variant="small" color={colors.textSecondary}>{SUPPORT_EMAIL}</Text>
                  </Stack>
                </Stack>
                <Text variant="body" color={colors.textSecondary}>
                  For receipts, account questions, and anything that needs a paper trail.
                </Text>
                <Button title="Send email" variant="secondary" onPress={openEmail} fullWidth />
              </Stack>
            </Card>
          </Pressable>
        </Stack>

        <Card>
          <Stack gap="md">
            <Text variant="h3">Common questions</Text>
            <Stack gap="md">
              {faqs.map((f, idx) => (
                <View key={f.q} style={[styles.faq, idx !== faqs.length - 1 && styles.faqBorder]}>
                  <Stack gap="xs">
                    <Stack direction="row" align="flex-start" gap="sm">
                      <Ionicons name="help-circle-outline" size={18} color={colors.primary} style={{ marginTop: 2 }} />
                      <Text variant="bodyStrong" style={{ flex: 1 }}>
                        {f.q}
                      </Text>
                    </Stack>
                    <Text variant="body" color={colors.textSecondary} style={{ paddingLeft: 26 }}>
                      {f.a}
                    </Text>
                  </Stack>
                </View>
              ))}
            </Stack>
          </Stack>
        </Card>

        <Card tone="muted">
          <Stack direction="row" align="center" gap="md">
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Stack style={{ flex: 1 }} gap="xs">
              <Text variant="bodyStrong">For on-site emergencies</Text>
              <Text variant="small" color={colors.textSecondary}>
                Call <Text variant="bodyStrong">{SUPPORT_PHONE}</Text> directly. Outside operating hours, leave a voice note on WhatsApp — we monitor for the keyword “urgent” 24/7.
              </Text>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
};

const styles = StyleSheet.create({
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faq: {
    paddingBottom: spacing.md,
  },
  faqBorder: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
  },
});
