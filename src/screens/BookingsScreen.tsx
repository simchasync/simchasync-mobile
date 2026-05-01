import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';

type PaymentStatus = 'unpaid' | 'partial' | 'paid';
type Booking = {
  id: string;
  eventType: string;
  clientName: string;
  eventDate: string;
  venue: string;
  totalPrice: number;
  deposit: number;
  paymentStatus: PaymentStatus;
  notes: string;
  hebrewDate?: string;
};

const initialBookings: Booking[] = [
  {
    id: '1',
    eventType: 'Wedding',
    clientName: 'Leah Cohen',
    eventDate: '2026-05-05',
    venue: 'Jerusalem Hall',
    totalPrice: 4500,
    deposit: 1500,
    paymentStatus: 'partial',
    notes: 'Need early setup at 4pm.',
    hebrewDate: '17 Iyar 5786',
  },
  {
    id: '2',
    eventType: 'Bar Mitzvah',
    clientName: 'Noam Levi',
    eventDate: '2026-05-09',
    venue: 'Tel Aviv Events',
    totalPrice: 3200,
    deposit: 3200,
    paymentStatus: 'paid',
    notes: 'Family playlist pre-approved.',
    hebrewDate: '21 Iyar 5786',
  },
  {
    id: '3',
    eventType: 'Corporate',
    clientName: 'Luma Group',
    eventDate: '2026-05-15',
    venue: 'Haifa Bay Center',
    totalPrice: 5100,
    deposit: 0,
    paymentStatus: 'unpaid',
    notes: 'Invoice to finance@luma.example',
    hebrewDate: '27 Iyar 5786',
  },
];

export function BookingsScreen() {
  const { palette } = useAppTheme();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [paymentFilter, setPaymentFilter] = useState<'all' | PaymentStatus>('all');
  const [eventDateFilter, setEventDateFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    eventType: 'Wedding',
    clientName: '',
    eventDate: '',
    venue: '',
    totalPrice: '',
    deposit: '',
    paymentStatus: 'unpaid' as PaymentStatus,
    notes: '',
  });

  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const paymentOk = paymentFilter === 'all' || b.paymentStatus === paymentFilter;
        const dateOk = !eventDateFilter || b.eventDate === eventDateFilter;
        return paymentOk && dateOk;
      }),
    [bookings, eventDateFilter, paymentFilter]
  );

  const resetForm = () => {
    setForm({
      eventType: 'Wedding',
      clientName: '',
      eventDate: '',
      venue: '',
      totalPrice: '',
      deposit: '',
      paymentStatus: 'unpaid',
      notes: '',
    });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (booking: Booking) => {
    setEditingId(booking.id);
    setForm({
      eventType: booking.eventType,
      clientName: booking.clientName,
      eventDate: booking.eventDate,
      venue: booking.venue,
      totalPrice: String(booking.totalPrice),
      deposit: String(booking.deposit),
      paymentStatus: booking.paymentStatus,
      notes: booking.notes,
    });
    setDialogOpen(true);
  };

  const saveBooking = () => {
    if (!form.eventDate) {
      Alert.alert('Date required', 'Please select an event date.');
      return;
    }
    if (!form.clientName.trim()) {
      Alert.alert('Client required', 'Please enter a client name.');
      return;
    }
    const total = Number(form.totalPrice) || 0;
    const deposit = Number(form.deposit) || 0;

    if (editingId) {
      setBookings((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? {
                ...b,
                eventType: form.eventType,
                clientName: form.clientName.trim(),
                eventDate: form.eventDate,
                venue: form.venue.trim(),
                totalPrice: total,
                deposit,
                paymentStatus: form.paymentStatus,
                notes: form.notes.trim(),
              }
            : b
        )
      );
    } else {
      const next: Booking = {
        id: `${Date.now()}`,
        eventType: form.eventType,
        clientName: form.clientName.trim(),
        eventDate: form.eventDate,
        venue: form.venue.trim(),
        totalPrice: total,
        deposit,
        paymentStatus: form.paymentStatus,
        notes: form.notes.trim(),
      };
      setBookings((prev) => [next, ...prev]);
    }
    setDialogOpen(false);
    resetForm();
  };

  const removeBooking = (id: string) => {
    Alert.alert('Delete booking?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setBookings((prev) => prev.filter((b) => b.id !== id)),
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient
        colors={palette.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.md,
            paddingBottom: spacing.xl,
            gap: spacing.md,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontSize: typography.title + 2, fontWeight: '800', color: palette.headlineMain }}>
              Bookings
            </Text>
            <Pressable
              onPress={openNew}
              style={({ pressed }) => ({
                backgroundColor: colors.primary,
                borderRadius: radius.md,
                paddingVertical: spacing.sm,
                paddingHorizontal: spacing.md,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                opacity: pressed ? 0.88 : 1,
              })}
            >
              <Ionicons name="add-outline" size={16} color="#0F1115" />
              <Text style={{ color: '#0F1115', fontWeight: '800', fontSize: 13 }}>New</Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {(['all', 'unpaid', 'partial', 'paid'] as const).map((status) => {
              const active = paymentFilter === status;
              return (
                <Pressable
                  key={status}
                  onPress={() => setPaymentFilter(status)}
                  style={{
                    borderRadius: radius.md,
                    borderWidth: 1,
                    borderColor: active ? colors.primary : palette.featureCardBorder,
                    backgroundColor: active
                      ? palette.isDark
                        ? 'rgba(242,176,30,0.15)'
                        : 'rgba(242,176,30,0.22)'
                      : palette.featureCardBg,
                    paddingVertical: 8,
                    paddingHorizontal: spacing.md,
                  }}
                >
                  <Text
                    style={{
                      color: active ? colors.primary : palette.featuresSubtitle,
                      fontWeight: '700',
                      textTransform: 'capitalize',
                    }}
                  >
                    {status}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            style={{
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: palette.featureCardBorder,
              backgroundColor: palette.featureCardBg,
              padding: spacing.md,
              gap: 6,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: palette.featuresSubtitle }}>
              Filter by date (YYYY-MM-DD)
            </Text>
            <TextInput
              value={eventDateFilter}
              onChangeText={setEventDateFilter}
              placeholder="2026-05-09"
              placeholderTextColor={palette.featuresSubtitle}
              style={{
                borderWidth: 1,
                borderColor: palette.featureCardBorder,
                borderRadius: radius.md,
                paddingHorizontal: 12,
                paddingVertical: 10,
                color: palette.headlineMain,
              }}
            />
            {eventDateFilter ? (
              <Pressable onPress={() => setEventDateFilter('')}>
                <Text style={{ color: colors.primary, fontWeight: '700' }}>Clear filter</Text>
              </Pressable>
            ) : null}
          </View>

          {filteredBookings.length === 0 ? (
            <View
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.featureCardBorder,
                backgroundColor: palette.featureCardBg,
                padding: spacing.xl,
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Ionicons name="calendar-outline" size={36} color={palette.featuresSubtitle} />
              <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>No bookings found.</Text>
            </View>
          ) : (
            filteredBookings.map((booking) => {
              const balanceDue = Math.max(booking.totalPrice - booking.deposit, 0);
              return (
                <View
                  key={booking.id}
                  style={{
                    borderRadius: radius.lg,
                    borderWidth: 1,
                    borderColor: palette.featureCardBorder,
                    backgroundColor: palette.featureCardBg,
                    padding: spacing.md,
                    gap: spacing.sm,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <View style={{ flex: 1, paddingRight: spacing.sm }}>
                      <Text style={{ color: palette.headlineMain, fontSize: 16, fontWeight: '800' }}>
                        {booking.eventType}
                      </Text>
                      <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>{booking.clientName}</Text>
                    </View>
                    <View
                      style={{
                        borderRadius: radius.pill,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        backgroundColor:
                          booking.paymentStatus === 'paid'
                            ? 'rgba(16,185,129,0.15)'
                            : booking.paymentStatus === 'partial'
                              ? 'rgba(245,158,11,0.15)'
                              : 'rgba(239,68,68,0.15)',
                      }}
                    >
                      <Text
                        style={{
                          color:
                            booking.paymentStatus === 'paid'
                              ? '#10B981'
                              : booking.paymentStatus === 'partial'
                                ? '#F59E0B'
                                : '#EF4444',
                          fontSize: 12,
                          fontWeight: '700',
                          textTransform: 'capitalize',
                        }}
                      >
                        {booking.paymentStatus}
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View>
                      <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>Date</Text>
                      <Text style={{ color: palette.headlineMain, fontWeight: '600' }}>{booking.eventDate}</Text>
                      {booking.hebrewDate ? (
                        <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>{booking.hebrewDate}</Text>
                      ) : null}
                    </View>
                    <View>
                      <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>Total</Text>
                      <Text style={{ color: palette.headlineMain, fontWeight: '700' }}>
                        ${booking.totalPrice.toLocaleString()}
                      </Text>
                      <Text style={{ color: '#F59E0B', fontSize: 11 }}>Due: ${balanceDue.toLocaleString()}</Text>
                    </View>
                  </View>

                  <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>Venue: {booking.venue || 'N/A'}</Text>
                  {booking.notes ? (
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>Notes: {booking.notes}</Text>
                  ) : null}

                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <Pressable
                      onPress={() => openEdit(booking)}
                      style={{
                        flex: 1,
                        borderRadius: radius.md,
                        borderWidth: 1,
                        borderColor: palette.featureCardBorder,
                        paddingVertical: 10,
                        alignItems: 'center',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <Ionicons name="create-outline" size={14} color={palette.headlineMain} />
                      <Text style={{ color: palette.headlineMain, fontWeight: '700', fontSize: 13 }}>Edit</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => removeBooking(booking.id)}
                      style={{
                        borderRadius: radius.md,
                        borderWidth: 1,
                        borderColor: 'rgba(239,68,68,0.35)',
                        paddingVertical: 10,
                        paddingHorizontal: 14,
                        alignItems: 'center',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        gap: 6,
                      }}
                    >
                      <Ionicons name="trash-outline" size={14} color="#EF4444" />
                      <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 13 }}>Delete</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>

        <Modal visible={dialogOpen} transparent animationType="slide" onRequestClose={() => setDialogOpen(false)}>
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(5,10,18,0.5)' }}>
            <View
              style={{
                maxHeight: '88%',
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                backgroundColor: palette.menuPanelBg,
                borderWidth: 1,
                borderColor: palette.menuPanelBorder,
                padding: spacing.lg,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: palette.menuTitle, fontSize: typography.title, fontWeight: '800' }}>
                  {editingId ? 'Edit Booking' : 'New Booking'}
                </Text>
                <Pressable
                  onPress={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                >
                  <Ionicons name="close-outline" size={24} color={palette.menuThemeIcon} />
                </Pressable>
              </View>

              <ScrollView
                style={{ marginTop: spacing.md }}
                contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.xl }}
                showsVerticalScrollIndicator={false}
              >
                {[
                  ['Event Type', 'eventType'],
                  ['Client', 'clientName'],
                  ['Date (YYYY-MM-DD)', 'eventDate'],
                  ['Venue', 'venue'],
                  ['Total Price', 'totalPrice'],
                  ['Deposit', 'deposit'],
                  ['Notes', 'notes'],
                ].map(([label, field]) => (
                  <View key={field as string} style={{ gap: 6 }}>
                    <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>{label}</Text>
                    <TextInput
                      value={form[field as keyof typeof form] as string}
                      onChangeText={(value) =>
                        setForm((prev) => ({ ...prev, [field]: value }))
                      }
                      placeholder={label}
                      placeholderTextColor={palette.featuresSubtitle}
                      style={{
                        borderWidth: 1,
                        borderColor: palette.menuItemBorder,
                        borderRadius: radius.md,
                        paddingHorizontal: 12,
                        paddingVertical: 11,
                        color: palette.headlineMain,
                      }}
                    />
                  </View>
                ))}

                <View style={{ gap: 6 }}>
                  <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>Payment Status</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {(['unpaid', 'partial', 'paid'] as const).map((s) => {
                      const active = form.paymentStatus === s;
                      return (
                        <Pressable
                          key={s}
                          onPress={() => setForm((prev) => ({ ...prev, paymentStatus: s }))}
                          style={{
                            flex: 1,
                            borderWidth: 1,
                            borderColor: active ? colors.primary : palette.menuItemBorder,
                            borderRadius: radius.md,
                            paddingVertical: 10,
                            alignItems: 'center',
                            backgroundColor: active
                              ? palette.isDark
                                ? 'rgba(242,176,30,0.14)'
                                : 'rgba(242,176,30,0.2)'
                              : 'transparent',
                          }}
                        >
                          <Text
                            style={{
                              color: active ? colors.primary : palette.menuItemText,
                              fontWeight: '700',
                              textTransform: 'capitalize',
                            }}
                          >
                            {s}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </ScrollView>

              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <Pressable
                  onPress={() => {
                    setDialogOpen(false);
                    resetForm();
                  }}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: palette.menuItemBorder,
                    borderRadius: radius.md,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={saveBooking}
                  style={{
                    flex: 1,
                    backgroundColor: colors.primary,
                    borderRadius: radius.md,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#0F1115', fontWeight: '800' }}>
                    {editingId ? 'Save changes' : 'Create booking'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}
