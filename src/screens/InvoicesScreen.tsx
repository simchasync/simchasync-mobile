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

type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';
type Invoice = {
  id: string;
  amount: number;
  status: InvoiceStatus;
  clientName: string;
  eventLabel: string;
  description: string;
  sentAt?: string;
};

const initialInvoices: Invoice[] = [
  {
    id: 'inv-1',
    amount: 1500,
    status: 'sent',
    clientName: 'Leah Cohen',
    eventLabel: 'Wedding - May 5, 2026',
    description: 'Deposit invoice',
    sentAt: '2026-04-25',
  },
  {
    id: 'inv-2',
    amount: 3000,
    status: 'paid',
    clientName: 'Noam Levi',
    eventLabel: 'Bar Mitzvah - May 9, 2026',
    description: 'Full payment',
    sentAt: '2026-04-20',
  },
  {
    id: 'inv-3',
    amount: 5100,
    status: 'overdue',
    clientName: 'Luma Group',
    eventLabel: 'Corporate - May 15, 2026',
    description: 'Event invoice',
    sentAt: '2026-04-10',
  },
];

export function InvoicesScreen() {
  const { palette } = useAppTheme();
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'unpaid' | 'pending'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<Invoice | null>(null);
  const [sendInvoice, setSendInvoice] = useState<Invoice | null>(null);
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
  const [form, setForm] = useState({
    amount: '',
    status: 'draft' as InvoiceStatus,
    clientName: '',
    eventLabel: '',
    description: '',
  });

  const filteredInvoices = useMemo(() => {
    if (statusFilter === 'all') return invoices;
    if (statusFilter === 'paid') return invoices.filter((i) => i.status === 'paid');
    if (statusFilter === 'pending') return invoices.filter((i) => i.status === 'sent');
    return invoices.filter((i) => i.status === 'draft' || i.status === 'overdue');
  }, [invoices, statusFilter]);

  const filterCounts = useMemo(
    () => ({
      all: invoices.length,
      paid: invoices.filter((i) => i.status === 'paid').length,
      unpaid: invoices.filter((i) => i.status === 'draft' || i.status === 'overdue').length,
      pending: invoices.filter((i) => i.status === 'sent').length,
    }),
    [invoices]
  );

  const resetForm = () => {
    setForm({
      amount: '',
      status: 'draft',
      clientName: '',
      eventLabel: '',
      description: '',
    });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (invoice: Invoice) => {
    setEditingId(invoice.id);
    setForm({
      amount: String(invoice.amount),
      status: invoice.status,
      clientName: invoice.clientName,
      eventLabel: invoice.eventLabel,
      description: invoice.description,
    });
    setDialogOpen(true);
  };

  const saveInvoice = () => {
    const amount = Number(form.amount);
    if (!amount || amount <= 0) {
      Alert.alert('Amount required', 'Please enter a valid invoice amount.');
      return;
    }
    if (!form.clientName.trim()) {
      Alert.alert('Client required', 'Please enter the client name.');
      return;
    }

    if (editingId) {
      setInvoices((prev) =>
        prev.map((i) =>
          i.id === editingId
            ? {
                ...i,
                amount,
                status: form.status,
                clientName: form.clientName.trim(),
                eventLabel: form.eventLabel.trim(),
                description: form.description.trim(),
                sentAt: form.status === 'sent' ? i.sentAt ?? new Date().toISOString().slice(0, 10) : i.sentAt,
              }
            : i
        )
      );
    } else {
      setInvoices((prev) => [
        {
          id: `inv-${Date.now()}`,
          amount,
          status: form.status,
          clientName: form.clientName.trim(),
          eventLabel: form.eventLabel.trim(),
          description: form.description.trim(),
          sentAt: form.status === 'sent' ? new Date().toISOString().slice(0, 10) : undefined,
        },
        ...prev,
      ]);
    }

    setDialogOpen(false);
    resetForm();
  };

  const removeInvoice = (id: string) => {
    Alert.alert('Delete invoice?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setInvoices((prev) => prev.filter((i) => i.id !== id)),
      },
    ]);
  };

  const markPaid = (invoice: Invoice) => {
    setInvoices((prev) =>
      prev.map((i) =>
        i.id === invoice.id
          ? {
              ...i,
              status: 'paid',
            }
          : i
      )
    );
    setPaymentInvoice(null);
  };

  const statusPill = (status: InvoiceStatus) => {
    if (status === 'paid') return { bg: 'rgba(16,185,129,0.15)', fg: '#10B981' };
    if (status === 'sent') return { bg: 'rgba(59,130,246,0.15)', fg: '#3B82F6' };
    if (status === 'overdue') return { bg: 'rgba(239,68,68,0.15)', fg: '#EF4444' };
    return { bg: 'rgba(120,130,150,0.2)', fg: palette.featuresSubtitle };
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
              Invoices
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
            {[
              { key: 'all', label: 'All' },
              { key: 'paid', label: 'Paid' },
              { key: 'unpaid', label: 'Unpaid' },
              { key: 'pending', label: 'Pending' },
            ].map((tab) => {
              const active = statusFilter === (tab.key as typeof statusFilter);
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setStatusFilter(tab.key as typeof statusFilter)}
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
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text style={{ color: active ? colors.primary : palette.featuresSubtitle, fontWeight: '700' }}>
                    {tab.label}
                  </Text>
                  <View
                    style={{
                      minWidth: 18,
                      height: 18,
                      borderRadius: 9,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: active ? 'rgba(242,176,30,0.25)' : 'rgba(120,130,150,0.2)',
                      paddingHorizontal: 4,
                    }}
                  >
                    <Text style={{ color: active ? colors.primary : palette.featuresSubtitle, fontSize: 10, fontWeight: '800' }}>
                      {filterCounts[tab.key as keyof typeof filterCounts]}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {filteredInvoices.length === 0 ? (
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
              <Ionicons name="receipt-outline" size={36} color={palette.featuresSubtitle} />
              <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>No invoices found.</Text>
            </View>
          ) : (
            filteredInvoices.map((invoice) => {
              const pill = statusPill(invoice.status);
              return (
                <View
                  key={invoice.id}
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
                      <Text style={{ color: palette.headlineMain, fontSize: 20, fontWeight: '800' }}>
                        ${invoice.amount.toLocaleString()}
                      </Text>
                      <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>{invoice.clientName}</Text>
                      {invoice.description ? (
                        <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>{invoice.description}</Text>
                      ) : null}
                    </View>
                    <View style={{ borderRadius: radius.pill, backgroundColor: pill.bg, paddingHorizontal: 10, paddingVertical: 5 }}>
                      <Text style={{ color: pill.fg, fontWeight: '700', fontSize: 12, textTransform: 'capitalize' }}>
                        {invoice.status}
                      </Text>
                    </View>
                  </View>

                  {invoice.eventLabel ? (
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>{invoice.eventLabel}</Text>
                  ) : null}
                  {invoice.sentAt ? (
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>Sent {invoice.sentAt}</Text>
                  ) : null}

                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 2 }}>
                    <Pressable
                      onPress={() => setPreviewInvoice(invoice)}
                      style={{
                        borderRadius: radius.md,
                        borderWidth: 1,
                        borderColor: palette.featureCardBorder,
                        paddingVertical: 9,
                        paddingHorizontal: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Ionicons name="eye-outline" size={14} color={palette.headlineMain} />
                      <Text style={{ color: palette.headlineMain, fontWeight: '700', fontSize: 12 }}>Preview</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => setSendInvoice(invoice)}
                      style={{
                        borderRadius: radius.md,
                        borderWidth: 1,
                        borderColor: palette.featureCardBorder,
                        paddingVertical: 9,
                        paddingHorizontal: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Ionicons name="send-outline" size={14} color={palette.headlineMain} />
                      <Text style={{ color: palette.headlineMain, fontWeight: '700', fontSize: 12 }}>Send</Text>
                    </Pressable>

                    {invoice.status !== 'paid' ? (
                      <Pressable
                        onPress={() => setPaymentInvoice(invoice)}
                        style={{
                          borderRadius: radius.md,
                          borderWidth: 1,
                          borderColor: 'rgba(16,185,129,0.35)',
                          paddingVertical: 9,
                          paddingHorizontal: 12,
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Ionicons name="cash-outline" size={14} color="#10B981" />
                        <Text style={{ color: '#10B981', fontWeight: '700', fontSize: 12 }}>Payment</Text>
                      </Pressable>
                    ) : null}

                    <Pressable
                      onPress={() => openEdit(invoice)}
                      style={{
                        borderRadius: radius.md,
                        borderWidth: 1,
                        borderColor: palette.featureCardBorder,
                        paddingVertical: 9,
                        paddingHorizontal: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Ionicons name="create-outline" size={14} color={palette.headlineMain} />
                      <Text style={{ color: palette.headlineMain, fontWeight: '700', fontSize: 12 }}>Edit</Text>
                    </Pressable>

                    <Pressable
                      onPress={() => removeInvoice(invoice.id)}
                      style={{
                        borderRadius: radius.md,
                        borderWidth: 1,
                        borderColor: 'rgba(239,68,68,0.35)',
                        paddingVertical: 9,
                        paddingHorizontal: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Ionicons name="trash-outline" size={14} color="#EF4444" />
                      <Text style={{ color: '#EF4444', fontWeight: '700', fontSize: 12 }}>Delete</Text>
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
                  {editingId ? 'Edit Invoice' : 'New Invoice'}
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
                  ['Amount', 'amount'],
                  ['Client', 'clientName'],
                  ['Event', 'eventLabel'],
                  ['Description', 'description'],
                ].map(([label, field]) => (
                  <View key={field as string} style={{ gap: 6 }}>
                    <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>
                      {label}{label === 'Amount' ? ' *' : ''}
                    </Text>
                    <TextInput
                      value={form[field as keyof typeof form] as string}
                      onChangeText={(value) => setForm((prev) => ({ ...prev, [field]: value }))}
                      placeholder={label}
                      placeholderTextColor={palette.featuresSubtitle}
                      keyboardType={field === 'amount' ? 'numeric' : 'default'}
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
                  <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>Status</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                    {(['draft', 'sent', 'paid', 'overdue'] as const).map((s) => {
                      const active = form.status === s;
                      return (
                        <Pressable
                          key={s}
                          onPress={() => setForm((prev) => ({ ...prev, status: s }))}
                          style={{
                            borderWidth: 1,
                            borderColor: active ? colors.primary : palette.menuItemBorder,
                            borderRadius: radius.md,
                            paddingVertical: 9,
                            paddingHorizontal: 12,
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
                  onPress={saveInvoice}
                  style={{
                    flex: 1,
                    backgroundColor: colors.primary,
                    borderRadius: radius.md,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#0F1115', fontWeight: '800' }}>
                    {editingId ? 'Save changes' : 'Create invoice'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={!!previewInvoice}
          transparent
          animationType="fade"
          onRequestClose={() => setPreviewInvoice(null)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(5,10,18,0.5)', justifyContent: 'center', padding: spacing.lg }}>
            <View
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.menuPanelBorder,
                backgroundColor: palette.menuPanelBg,
                padding: spacing.lg,
                gap: spacing.sm,
              }}
            >
              <Text style={{ color: palette.menuTitle, fontSize: typography.title, fontWeight: '800' }}>
                Invoice Preview
              </Text>
              <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>
                ${previewInvoice?.amount.toLocaleString()} - {previewInvoice?.clientName}
              </Text>
              <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>{previewInvoice?.description}</Text>
              <Pressable
                onPress={() => setPreviewInvoice(null)}
                style={{
                  marginTop: spacing.sm,
                  alignSelf: 'flex-end',
                  borderWidth: 1,
                  borderColor: palette.menuItemBorder,
                  borderRadius: radius.md,
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                }}
              >
                <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <Modal
          visible={!!sendInvoice}
          transparent
          animationType="fade"
          onRequestClose={() => setSendInvoice(null)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(5,10,18,0.5)', justifyContent: 'center', padding: spacing.lg }}>
            <View
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.menuPanelBorder,
                backgroundColor: palette.menuPanelBg,
                padding: spacing.lg,
                gap: spacing.sm,
              }}
            >
              <Text style={{ color: palette.menuTitle, fontSize: typography.title, fontWeight: '800' }}>
                Send Invoice
              </Text>
              <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>
                Send flow can be wired to email/SMS API here next.
              </Text>
              <Pressable
                onPress={() => setSendInvoice(null)}
                style={{
                  marginTop: spacing.sm,
                  alignSelf: 'flex-end',
                  borderWidth: 1,
                  borderColor: palette.menuItemBorder,
                  borderRadius: radius.md,
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                }}
              >
                <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <Modal
          visible={!!paymentInvoice}
          transparent
          animationType="fade"
          onRequestClose={() => setPaymentInvoice(null)}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(5,10,18,0.5)', justifyContent: 'center', padding: spacing.lg }}>
            <View
              style={{
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: palette.menuPanelBorder,
                backgroundColor: palette.menuPanelBg,
                padding: spacing.lg,
                gap: spacing.sm,
              }}
            >
              <Text style={{ color: palette.menuTitle, fontSize: typography.title, fontWeight: '800' }}>
                Record Payment
              </Text>
              <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>
                Mark invoice as paid?
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.sm }}>
                <Pressable
                  onPress={() => setPaymentInvoice(null)}
                  style={{
                    borderWidth: 1,
                    borderColor: palette.menuItemBorder,
                    borderRadius: radius.md,
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                  }}
                >
                  <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => paymentInvoice && markPaid(paymentInvoice)}
                  style={{
                    backgroundColor: '#10B981',
                    borderRadius: radius.md,
                    paddingVertical: 8,
                    paddingHorizontal: 14,
                  }}
                >
                  <Text style={{ color: '#0B1A14', fontWeight: '800' }}>Mark paid</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}
