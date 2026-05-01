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

type Client = {
  id: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
};

const initialClients: Client[] = [
  {
    id: '1',
    name: 'Leah Cohen',
    email: 'leah@example.com',
    phone: '+972 54-555-1001',
    notes: 'Prefers WhatsApp updates.',
  },
  {
    id: '2',
    name: 'Noam Levi',
    email: 'noam@example.com',
    phone: '+972 54-555-1002',
    notes: 'Family contact: Avi Levi.',
  },
  {
    id: '3',
    name: 'Luma Group',
    email: 'events@luma.example',
    phone: '+972 54-555-2001',
    notes: 'Corporate billing account.',
  },
];

export function ClientsScreen() {
  const { palette } = useAppTheme();
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [historyClient, setHistoryClient] = useState<Client | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    notes: '',
  });

  const filteredClients = useMemo(
    () =>
      clients.filter((cl) => {
        const needle = search.trim().toLowerCase();
        if (!needle) return true;
        return (
          cl.name.toLowerCase().includes(needle) ||
          cl.email.toLowerCase().includes(needle) ||
          cl.phone.includes(needle)
        );
      }),
    [clients, search]
  );

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', notes: '' });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (client: Client) => {
    setEditingId(client.id);
    setForm({
      name: client.name,
      email: client.email,
      phone: client.phone,
      notes: client.notes,
    });
    setDialogOpen(true);
  };

  const saveClient = () => {
    if (!form.name.trim()) {
      Alert.alert('Name required', 'Please enter a client name.');
      return;
    }

    if (editingId) {
      setClients((prev) =>
        prev.map((cl) =>
          cl.id === editingId
            ? {
                ...cl,
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                notes: form.notes.trim(),
              }
            : cl
        )
      );
    } else {
      setClients((prev) => [
        {
          id: `${Date.now()}`,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          notes: form.notes.trim(),
        },
        ...prev,
      ]);
    }
    setDialogOpen(false);
    resetForm();
  };

  const removeClient = (id: string) => {
    Alert.alert('Delete client?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setClients((prev) => prev.filter((cl) => cl.id !== id)),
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
              Clients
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

          <View
            style={{
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: palette.featureCardBorder,
              backgroundColor: palette.featureCardBg,
              paddingHorizontal: spacing.md,
              paddingVertical: 8,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Ionicons name="search-outline" size={16} color={palette.featuresSubtitle} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search client, email, phone"
              placeholderTextColor={palette.featuresSubtitle}
              style={{ flex: 1, color: palette.headlineMain, paddingVertical: 4 }}
            />
          </View>

          {filteredClients.length === 0 ? (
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
              <Ionicons name="people-outline" size={36} color={palette.featuresSubtitle} />
              <Text style={{ color: palette.featuresSubtitle, fontSize: typography.body }}>No clients found.</Text>
            </View>
          ) : (
            filteredClients.map((client) => (
              <View
                key={client.id}
                style={{
                  borderRadius: radius.lg,
                  borderWidth: 1,
                  borderColor: palette.featureCardBorder,
                  backgroundColor: palette.featureCardBg,
                  padding: spacing.md,
                  gap: spacing.sm,
                }}
              >
                <View>
                  <Text style={{ color: palette.headlineMain, fontSize: 16, fontWeight: '800' }}>{client.name}</Text>
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>{client.email || 'No email'}</Text>
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>{client.phone || 'No phone'}</Text>
                </View>

                {client.notes ? (
                  <Text style={{ color: palette.featuresSubtitle, fontSize: 12 }}>Notes: {client.notes}</Text>
                ) : null}

                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable
                    onPress={() => setHistoryClient(client)}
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
                    <Ionicons name="time-outline" size={14} color={palette.headlineMain} />
                    <Text style={{ color: palette.headlineMain, fontWeight: '700', fontSize: 13 }}>History</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openEdit(client)}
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
                    onPress={() => removeClient(client.id)}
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
            ))
          )}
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
                  {editingId ? 'Edit Client' : 'New Client'}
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
                  onPress={saveClient}
                  style={{
                    flex: 1,
                    backgroundColor: colors.primary,
                    borderRadius: radius.md,
                    paddingVertical: 12,
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ color: '#0F1115', fontWeight: '800' }}>
                    {editingId ? 'Save changes' : 'Create client'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={!!historyClient}
          transparent
          animationType="fade"
          onRequestClose={() => setHistoryClient(null)}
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
                Client History
              </Text>
              <Text style={{ color: palette.menuItemText, fontWeight: '700' }}>{historyClient?.name}</Text>
              <Text style={{ color: palette.featuresSubtitle, fontSize: 13 }}>
                Booking history details from web flow can be wired here next.
              </Text>
              <Pressable
                onPress={() => setHistoryClient(null)}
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
      </LinearGradient>
    </SafeAreaView>
  );
}
