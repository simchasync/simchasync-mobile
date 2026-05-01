import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';

export function HomeScreen() {
  const { palette } = useAppTheme();
  const [email, setEmail] = useState<string>('admin');
  const [loading, setLoading] = useState(true);
  const [eventsCount, setEventsCount] = useState(8);
  const [paidCount, setPaidCount] = useState(5);
  const [totalRevenue, setTotalRevenue] = useState(12800);
  const [outstanding, setOutstanding] = useState(3400);
  const [invoicePaid, setInvoicePaid] = useState(7200);
  const [upcoming, setUpcoming] = useState<
    Array<{ id: string; title: string; subtitle: string; dateLabel: string }>
  >([
    { id: '1', title: 'Wedding', subtitle: 'Leah Cohen · Jerusalem', dateLabel: 'May 5, 2026' },
    { id: '2', title: 'Bar Mitzvah', subtitle: 'Noam Levi · Tel Aviv', dateLabel: 'May 9, 2026' },
    { id: '3', title: 'Corporate Event', subtitle: 'Luma Group · Haifa', dateLabel: 'May 15, 2026' },
  ]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setEmail(user.email);
      }

      if (!user) {
        return;
      }

      const [{ data: eventsData }, { data: invoicesData }] = await Promise.all([
        supabase
          .from('events')
          .select('id, event_type, event_date, venue, total_price, deposit, payment_status, clients(name)')
          .order('event_date', { ascending: true })
          .limit(20),
        supabase.from('invoices').select('id, amount, status').limit(50),
      ]);

      if (eventsData && eventsData.length > 0) {
        const paidEvents = eventsData.filter((e: any) => e.payment_status === 'paid');
        const unpaidEvents = eventsData.filter((e: any) => e.payment_status !== 'paid');
        const revenue = eventsData.reduce((sum: number, e: any) => sum + (Number(e.total_price) || 0), 0);
        const pending = unpaidEvents.reduce(
          (sum: number, e: any) =>
            sum + Math.max((Number(e.total_price) || 0) - (Number(e.deposit) || 0), 0),
          0
        );
        const now = new Date();
        const upcomingEvents = eventsData
          .filter((e: any) => new Date(e.event_date) >= now)
          .slice(0, 5)
          .map((e: any) => ({
            id: String(e.id),
            title: e.event_type ?? 'Event',
            subtitle: `${e.clients?.name ?? 'No client'} · ${e.venue ?? 'No venue'}`,
            dateLabel: new Date(e.event_date).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
          }));

        setEventsCount(eventsData.length);
        setPaidCount(paidEvents.length);
        setTotalRevenue(revenue);
        setOutstanding(pending);
        if (upcomingEvents.length > 0) {
          setUpcoming(upcomingEvents);
        }
      }

      if (invoicesData && invoicesData.length > 0) {
        const paidInvoices = invoicesData.filter((i: any) => i.status === 'paid');
        setInvoicePaid(paidInvoices.reduce((sum: number, i: any) => sum + (Number(i.amount) || 0), 0));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.safeAreaBg }} edges={['left', 'right']}>
      <LinearGradient
        colors={palette.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: spacing.lg,
              paddingTop: spacing.md,
              paddingBottom: spacing.xl + 12,
              gap: spacing.md,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text
                  style={{
                    color: palette.headlineMain,
                    fontSize: typography.title + 2,
                    fontWeight: '800',
                  }}
                >
                  Dashboard
                </Text>
                <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
              </View>
              <Text
                style={{
                  color: palette.featuresSubtitle,
                  fontSize: typography.body,
                }}
              >
                Welcome back, {email}.
              </Text>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {[
                { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, sub: 'Expected from all bookings', icon: 'cash-outline' },
                { label: 'Outstanding', value: `$${outstanding.toLocaleString()}`, sub: 'Pending collections', icon: 'alert-circle-outline' },
                { label: 'Invoices Paid', value: `$${invoicePaid.toLocaleString()}`, sub: 'Received invoices', icon: 'trending-up-outline' },
                { label: 'Paid Bookings', value: `${paidCount}/${eventsCount}`, sub: 'Paid of total', icon: 'calendar-outline' },
              ].map((s) => (
                <View
                  key={s.label}
                  style={{
                    width: '48.5%',
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: palette.featureCardBorder,
                    backgroundColor: palette.featureCardBg,
                    padding: spacing.md,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text
                      style={{
                        color: palette.featuresSubtitle,
                        fontSize: 11,
                        fontWeight: '700',
                        textTransform: 'uppercase',
                      }}
                    >
                      {s.label}
                    </Text>
                    <Ionicons name={s.icon as any} size={16} color={colors.primary} />
                  </View>
                  <Text style={{ color: palette.headlineMain, fontSize: 22, fontWeight: '800' }}>{s.value}</Text>
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 11, marginTop: 2 }}>{s.sub}</Text>
                </View>
              ))}
            </View>

            <View
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.featureCardBorder,
                backgroundColor: palette.featureCardBg,
                padding: spacing.md,
                gap: spacing.sm,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 12,
                      backgroundColor: 'rgba(242,176,30,0.15)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                  </View>
                  <Text style={{ color: palette.headlineMain, fontSize: 17, fontWeight: '800' }}>
                    Upcoming Events
                  </Text>
                </View>
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>
                  {upcoming.length} events
                </Text>
              </View>

              {upcoming.map((event) => (
                <View
                  key={event.id}
                  style={{
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: palette.featureCardBorder,
                    backgroundColor: palette.isDark ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.8)',
                    padding: spacing.sm,
                    gap: 2,
                  }}
                >
                  <Text style={{ color: palette.headlineMain, fontSize: 14, fontWeight: '700' }}>
                    {event.title}
                  </Text>
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>{event.subtitle}</Text>
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>{event.dateLabel}</Text>
                </View>
              ))}
            </View>

          </ScrollView>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}
