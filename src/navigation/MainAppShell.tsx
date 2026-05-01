import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Pressable, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from '../screens/HomeScreen';
import { BookingsScreen } from '../screens/BookingsScreen';
import { ClientsScreen } from '../screens/ClientsScreen';
import { InvoicesScreen } from '../screens/InvoicesScreen';
import { AgentsScreen } from '../screens/AgentsScreen';
import { FinanceScreen } from '../screens/FinanceScreen';
import { TeamScreen } from '../screens/TeamScreen';
import { SocialMediaScreen } from '../screens/SocialMediaScreen';
import { SupportScreen } from '../screens/SupportScreen';
import { BookingPageScreen } from '../screens/BookingPageScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { supabase } from '../lib/supabase';
import { authStorage } from '../lib/authStorage';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { radius, spacing, typography } from '../theme';

type Section =
  | 'Dashboard'
  | 'Bookings'
  | 'Clients'
  | 'Invoices'
  | 'Agents'
  | 'Finance'
  | 'Team'
  | 'Social Media'
  | 'Support'
  | 'Booking Page'
  | 'Settings';

const sectionIcons: Record<Section, keyof typeof Ionicons.glyphMap> = {
  Dashboard: 'grid-outline',
  Bookings: 'calendar-outline',
  Clients: 'people-outline',
  Invoices: 'receipt-outline',
  Agents: 'person-add-outline',
  Finance: 'bar-chart-outline',
  Team: 'people-circle-outline',
  'Social Media': 'share-social-outline',
  Support: 'help-circle-outline',
  'Booking Page': 'color-wand-outline',
  Settings: 'settings-outline',
};

const DRAWER_WIDTH = 280;

const TENANT_STORAGE_KEY = 'simchasync_active_tenant';

type UserTenantRow = { tenant_id: string; tenant_name: string; tenant_slug: string; role: string };

function formatTenantRoleLabel(role: string | null | undefined) {
  if (!role) return '—';
  const map: Record<string, string> = {
    owner: 'Owner',
    booking_manager: 'Booking Manager',
    social_media_manager: 'Social Media Manager',
    member: 'Member',
  };
  return (
    map[role] ??
    role.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
}

export function MainAppShell() {
  const navigation = useNavigation<any>();
  const { palette } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [section, setSection] = useState<Section>('Dashboard');
  const [signingOut, setSigningOut] = useState(false);
  const [drawerAccountLoading, setDrawerAccountLoading] = useState(true);
  const [drawerAccount, setDrawerAccount] = useState({
    displayName: '',
    roleLabel: '',
    workspaceLabel: '',
    workspaceIsActive: false,
  });
  const drawerX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const loadDrawerAccount = useCallback(async () => {
    setDrawerAccountLoading(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const u = session?.user;
      if (!u) {
        setDrawerAccount({
          displayName: '',
          roleLabel: '',
          workspaceLabel: '',
          workspaceIsActive: false,
        });
        return;
      }

      try {
        await supabase.functions.invoke('ensure-user-onboarding');
      } catch {
        /* best-effort: tenant row may already exist */
      }

      await new Promise((r) => setTimeout(r, 120));

      const [tenantIdRes, profileRes, storedTenantRaw] = await Promise.all([
        supabase.rpc('get_user_tenant_id', { _user_id: u.id }),
        supabase.from('profiles').select('full_name').eq('user_id', u.id).maybeSingle(),
        authStorage.getItem(TENANT_STORAGE_KEY),
      ]);

      let tenantId = tenantIdRes.data as string | null;
      let userTenants: UserTenantRow[] = [];
      const { data: tenantsData, error: tenantsErr } = await supabase.rpc('get_user_tenants', {
        _user_id: u.id,
      });
      if (!tenantsErr && Array.isArray(tenantsData)) {
        userTenants = tenantsData as UserTenantRow[];
      }

      if (userTenants.length > 0) {
        const stored =
          storedTenantRaw && userTenants.some((t) => t.tenant_id === storedTenantRaw)
            ? storedTenantRaw
            : null;
        tenantId = stored ?? userTenants[0].tenant_id;
      }

      let roleRaw: string | null = null;
      if (tenantId) {
        const { data: r } = await supabase.rpc('get_tenant_member_role', {
          _tenant_id: tenantId,
          _user_id: u.id,
        });
        roleRaw = r as string | null;
      }

      const current = tenantId ? userTenants.find((t) => t.tenant_id === tenantId) : undefined;
      const namedWorkspace = current?.tenant_name?.trim() ?? '';

      /** True when this drawer row is showing the tenant the app is scoped to */
      const workspaceIsActive = Boolean(tenantId);
      let workspaceLabel: string;
      if (workspaceIsActive) {
        workspaceLabel = namedWorkspace || 'Workspace';
      } else {
        workspaceLabel = 'Workspace not linked — open SimchaSync on web once';
      }

      const metaName =
        typeof u.user_metadata?.full_name === 'string' ? u.user_metadata.full_name : '';

      let profileFull: string | null = null;
      if (!profileRes.error && profileRes.data?.full_name) {
        profileFull = profileRes.data.full_name.trim();
      }

      const displayName =
        profileFull ||
        metaName.trim() ||
        u.email?.split('@')[0] ||
        'Account';

      const roleLabel = tenantId ? formatTenantRoleLabel(roleRaw) : '';

      setDrawerAccount({
        displayName,
        roleLabel,
        workspaceLabel,
        workspaceIsActive,
      });
    } catch {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const u = session?.user;
      setDrawerAccount({
        displayName: u?.email?.split('@')[0] || 'Account',
        roleLabel: '',
        workspaceLabel: "Couldn't load workspace",
        workspaceIsActive: false,
      });
    } finally {
      setDrawerAccountLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDrawerAccount();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void loadDrawerAccount();
    });
    return () => subscription.unsubscribe();
  }, [loadDrawerAccount]);

  useEffect(() => {
    if (menuOpen) void loadDrawerAccount();
  }, [menuOpen, loadDrawerAccount]);

  const screen = useMemo(() => {
    if (section === 'Bookings') return <BookingsScreen />;
    if (section === 'Clients') return <ClientsScreen />;
    if (section === 'Invoices') return <InvoicesScreen />;
    if (section === 'Agents') return <AgentsScreen />;
    if (section === 'Finance') return <FinanceScreen />;
    if (section === 'Team') return <TeamScreen />;
    if (section === 'Social Media') return <SocialMediaScreen />;
    if (section === 'Support') return <SupportScreen />;
    if (section === 'Booking Page') return <BookingPageScreen />;
    if (section === 'Settings') return <SettingsScreen />;
    return <HomeScreen />;
  }, [section]);

  const onSignOut = async () => {
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      const parentNavigation = navigation.getParent();
      if (parentNavigation) {
        parentNavigation.reset({ index: 0, routes: [{ name: 'Landing' }] });
      } else {
        navigation.reset({ index: 0, routes: [{ name: 'Landing' }] });
      }
    } finally {
      setSigningOut(false);
      setMenuOpen(false);
    }
  };

  useEffect(() => {
    if (menuOpen) {
      setMenuMounted(true);
      Animated.parallel([
        Animated.timing(drawerX, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    if (!menuMounted) return;
    Animated.parallel([
      Animated.timing(drawerX, {
        toValue: -DRAWER_WIDTH,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setMenuMounted(false);
      }
    });
  }, [drawerX, menuMounted, menuOpen, overlayOpacity]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.safeAreaBg }} edges={['top', 'left', 'right']}>
      <View
        style={{
          height: 56,
          borderBottomWidth: 1,
          borderBottomColor: palette.topBarBorder,
          backgroundColor: palette.topBarBg,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: spacing.md,
          gap: spacing.sm,
        }}
      >
        <Pressable
          onPress={() => setMenuOpen(true)}
          hitSlop={8}
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.md,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="menu-outline" size={24} color={palette.hamburgerIcon} />
        </Pressable>
      </View>

      <View style={{ flex: 1 }}>{screen}</View>

      {menuMounted ? (
        <View style={{ position: 'absolute', inset: 0, zIndex: 20 }}>
          <Animated.View
            style={{
              ...({
                position: 'absolute',
                inset: 0,
                backgroundColor: palette.menuOverlayDim,
              } as const),
              opacity: overlayOpacity,
            }}
          />
          <Pressable style={{ position: 'absolute', inset: 0 }} onPress={() => setMenuOpen(false)} />
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: DRAWER_WIDTH,
              borderRightWidth: 1,
              borderRightColor: palette.menuPanelBorder,
              backgroundColor: palette.menuPanelBg,
              paddingTop: insets.top + spacing.lg,
              paddingHorizontal: spacing.md,
              gap: spacing.sm,
              transform: [{ translateX: drawerX }],
            }}
          >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ color: palette.menuTitle, fontSize: typography.title, fontWeight: '800' }}>
                  SimchaSync
                </Text>
                <Pressable onPress={() => setMenuOpen(false)} hitSlop={8}>
                  <Ionicons name="close-outline" size={24} color={palette.menuThemeIcon} />
                </Pressable>
              </View>

              <View
                style={{
                  marginBottom: spacing.sm,
                  paddingBottom: spacing.md,
                  borderBottomWidth: 1,
                  borderBottomColor: palette.menuPanelBorder,
                  flexDirection: 'row',
                  gap: spacing.md,
                  alignItems: 'flex-start',
                }}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: palette.isDark ? 'rgba(242,176,30,0.12)' : 'rgba(242,176,30,0.2)',
                  }}
                >
                  <Ionicons name="person" size={28} color={colors.primary} />
                </View>
                <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
                  <Text
                    style={{
                      color: palette.menuTitle,
                      fontSize: typography.body,
                      fontWeight: '700',
                    }}
                    numberOfLines={1}
                  >
                    {drawerAccountLoading
                      ? 'Loading…'
                      : drawerAccount.displayName || 'Account'}
                  </Text>
                  {drawerAccountLoading ? null : drawerAccount.roleLabel ? (
                    <Text
                      style={{
                        color: palette.featuresSubtitle,
                        fontSize: 13,
                        fontWeight: '500',
                      }}
                      numberOfLines={1}
                    >
                      {drawerAccount.roleLabel}
                    </Text>
                  ) : null}
                  <View
                    style={{
                      marginTop: 4,
                      paddingTop: 8,
                      borderTopWidth: 1,
                      borderTopColor: palette.menuPanelBorder,
                      gap: 4,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Ionicons
                        name={drawerAccount.workspaceIsActive ? 'checkmark-circle' : 'alert-circle-outline'}
                        size={16}
                        color={drawerAccount.workspaceIsActive ? colors.primary : palette.featuresSubtitle}
                      />
                      <Text
                        style={{
                          color: palette.menuItemText,
                          fontSize: 11,
                          fontWeight: '700',
                          textTransform: 'uppercase',
                          letterSpacing: 0.35,
                          flex: 1,
                        }}
                        numberOfLines={1}
                      >
                        {drawerAccount.workspaceIsActive ? 'Current workspace' : 'Workspace'}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Ionicons name="business-outline" size={16} color={colors.primary} />
                      <Text
                        style={{
                          color: palette.menuTitle,
                          fontSize: 13,
                          fontWeight: '600',
                          flex: 1,
                        }}
                        numberOfLines={2}
                      >
                        {drawerAccountLoading ? 'Loading workspace…' : drawerAccount.workspaceLabel}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {([
                'Dashboard',
                'Bookings',
                'Clients',
                'Invoices',
                'Agents',
                'Finance',
                'Team',
                'Social Media',
                'Support',
                'Booking Page',
                'Settings',
              ] as const).map((item) => {
                const active = section === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => {
                      setSection(item);
                      setMenuOpen(false);
                    }}
                    style={{
                      borderRadius: radius.md,
                      borderWidth: 1,
                      borderColor: active ? colors.primary : palette.menuItemBorder,
                      backgroundColor: active
                        ? (palette.isDark ? 'rgba(242,176,30,0.15)' : 'rgba(242,176,30,0.22)')
                        : 'transparent',
                      paddingVertical: spacing.md,
                      paddingHorizontal: spacing.md,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: spacing.sm,
                    }}
                  >
                    <Ionicons
                      name={sectionIcons[item]}
                      size={18}
                      color={active ? colors.primary : palette.menuItemText}
                    />
                    <Text
                      style={{
                        color: active ? colors.primary : palette.menuItemText,
                        fontSize: typography.body,
                        fontWeight: active ? '700' : '600',
                      }}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}

              <View style={{ flex: 1 }} />

              <Pressable
                onPress={onSignOut}
                disabled={signingOut}
                style={({ pressed }) => ({
                  marginBottom: spacing.md + insets.bottom,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: palette.menuItemBorder,
                  paddingVertical: spacing.md,
                  paddingHorizontal: spacing.md,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: spacing.sm,
                  opacity: signingOut || pressed ? 0.8 : 1,
                })}
              >
                {signingOut ? (
                  <ActivityIndicator size="small" color={palette.menuItemText} />
                ) : (
                  <>
                    <Ionicons name="log-out-outline" size={18} color={palette.menuItemText} />
                    <Text
                      style={{
                        color: palette.menuItemText,
                        fontSize: typography.body,
                        fontWeight: '700',
                      }}
                    >
                      Sign out
                    </Text>
                  </>
                )}
              </Pressable>
            </Animated.View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}
