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

type Agent = {
  id: string;
  name: string;
  email: string;
  phone: string;
  commissionRate: number;
  notes: string;
  bookingCount: number;
  totalCommission: number;
  paidCommission: number;
};

const seedAgents: Agent[] = [
  {
    id: 'a1',
    name: 'Daniel Ben-Ami',
    email: 'daniel.agent@example.com',
    phone: '+972 54-111-1001',
    commissionRate: 10,
    notes: 'Wedding-focused referrer',
    bookingCount: 4,
    totalCommission: 1800,
    paidCommission: 1200,
  },
  {
    id: 'a2',
    name: 'Maya Shalev',
    email: 'maya.agent@example.com',
    phone: '+972 54-111-1002',
    commissionRate: 12,
    notes: 'Corporate contacts',
    bookingCount: 3,
    totalCommission: 1450,
    paidCommission: 900,
  },
];

export function AgentsScreen() {
  const { palette } = useAppTheme();
  const [agents, setAgents] = useState<Agent[]>(seedAgents);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    commissionRate: '10',
    notes: '',
  });

  const totals = useMemo(() => {
    const totalCommissions = agents.reduce((sum, a) => sum + a.totalCommission, 0);
    const totalPaid = agents.reduce((sum, a) => sum + a.paidCommission, 0);
    return {
      agents: agents.length,
      totalCommissions,
      totalPaid,
      totalPending: totalCommissions - totalPaid,
    };
  }, [agents]);

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', commissionRate: '10', notes: '' });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (agent: Agent) => {
    setEditingId(agent.id);
    setForm({
      name: agent.name,
      email: agent.email,
      phone: agent.phone,
      commissionRate: String(agent.commissionRate),
      notes: agent.notes,
    });
    setDialogOpen(true);
  };

  const saveAgent = () => {
    if (!form.name.trim()) {
      Alert.alert('Name required', 'Please enter an agent name.');
      return;
    }
    const commissionRate = Number(form.commissionRate) || 10;

    if (editingId) {
      setAgents((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? {
                ...a,
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                commissionRate,
                notes: form.notes.trim(),
              }
            : a
        )
      );
    } else {
      setAgents((prev) => [
        {
          id: `a-${Date.now()}`,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          commissionRate,
          notes: form.notes.trim(),
          bookingCount: 0,
          totalCommission: 0,
          paidCommission: 0,
        },
        ...prev,
      ]);
    }
    setDialogOpen(false);
    resetForm();
  };

  const removeAgent = (id: string) => {
    Alert.alert('Delete agent?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setAgents((prev) => prev.filter((a) => a.id !== id)),
      },
    ]);
  };

  const fmt = (n: number) => `$${n.toLocaleString()}`;

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
      <LinearGradient colors={palette.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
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
              Agents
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
              <Text style={{ color: '#0F1115', fontWeight: '800', fontSize: 13 }}>Add</Text>
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {[
              { label: 'Total Agents', value: totals.agents, icon: 'people-outline' },
              { label: 'Commissions', value: fmt(totals.totalCommissions), icon: 'cash-outline' },
              { label: 'Paid Out', value: fmt(totals.totalPaid), icon: 'checkmark-circle-outline' },
              { label: 'Pending', value: fmt(totals.totalPending), icon: 'time-outline' },
            ].map((card) => (
              <View
                key={card.label}
                style={{
                  width: '48.5%',
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: palette.featureCardBorder,
                  backgroundColor: palette.featureCardBg,
                  padding: spacing.md,
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 11, fontWeight: '700' }}>{card.label}</Text>
                  <Ionicons name={card.icon as any} size={16} color={colors.primary} />
                </View>
                <Text style={{ color: palette.headlineMain, fontSize: 20, fontWeight: '800' }}>{card.value}</Text>
              </View>
            ))}
          </View>

          {agents.map((agent) => {
            const pending = agent.totalCommission - agent.paidCommission;
            return (
              <View
                key={agent.id}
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
                    <Text style={{ color: palette.headlineMain, fontSize: 16, fontWeight: '800' }}>{agent.name}</Text>
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>{agent.email || agent.phone || 'No contact'}</Text>
                  </View>
                  <View style={{ borderRadius: radius.pill, borderWidth: 1, borderColor: palette.featureCardBorder, paddingHorizontal: 10, paddingVertical: 4 }}>
                    <Text style={{ color: palette.featuresSubtitle, fontWeight: '700', fontSize: 12 }}>{agent.commissionRate}%</Text>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View>
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>Referrals</Text>
                    <Text style={{ color: palette.headlineMain, fontWeight: '700' }}>{agent.bookingCount}</Text>
                  </View>
                  <View>
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>Earned</Text>
                    <Text style={{ color: '#10B981', fontWeight: '700' }}>{fmt(agent.totalCommission)}</Text>
                  </View>
                  <View>
                    <Text style={{ color: palette.featuresSubtitle, fontSize: 11 }}>Pending</Text>
                    <Text style={{ color: '#F59E0B', fontWeight: '700' }}>{fmt(pending)}</Text>
                  </View>
                </View>

                {agent.notes ? (
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>Notes: {agent.notes}</Text>
                ) : null}

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable
                    onPress={() => openEdit(agent)}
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
                    onPress={() => removeAgent(agent.id)}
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
          })}
        </ScrollView>

        <Modal visible={dialogOpen} transparent animationType="slide" onRequestClose={() => setDialogOpen(false)}>
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(5,10,18,0.5)' }}>
            <View
              style={{
                maxHeight: '86%',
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
                  {editingId ? 'Edit Agent' : 'Add Agent'}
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
                  ['Name', 'name'],
                  ['Email', 'email'],
                  ['Phone', 'phone'],
                  ['Commission Rate (%)', 'commissionRate'],
                  ['Notes', 'notes'],
                ].map(([label, field]) => (
                  <View key={field as string} style={{ gap: 6 }}>
                    <Text style={{ color: palette.menuItemText, fontWeight: '700', fontSize: 12 }}>
                      {label}{label === 'Name' ? ' *' : ''}
                    </Text>
                    <TextInput
                      value={form[field as keyof typeof form]}
                      onChangeText={(value) => setForm((prev) => ({ ...prev, [field]: value }))}
                      placeholder={label}
                      placeholderTextColor={palette.featuresSubtitle}
                      keyboardType={field === 'commissionRate' ? 'numeric' : 'default'}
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
                  onPress={saveAgent}
                  style={{
                    flex: 1,
                    backgroundColor: colors.primary,
                    borderRadius: radius.md,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#0F1115', fontWeight: '800' }}>
                    {editingId ? 'Save changes' : 'Save'}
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
