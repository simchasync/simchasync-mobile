import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/AppNavigator';
import { useAppTheme } from '../theme/appTheme';
import { colors } from '../theme/colors';
import { buildLandingStyles } from './landingScreenStyles';
import { spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Landing'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const featureItems: { icon: IoniconName; title: string; desc: string }[] = [
  {
    icon: 'calendar-outline',
    title: 'Smart Bookings',
    desc: 'Manage events with Hebrew dates, venues, contracts, and voice memos.',
  },
  {
    icon: 'people-outline',
    title: 'Client CRM',
    desc: 'Track client history, preferences, and outstanding balances.',
  },
  {
    icon: 'document-text-outline',
    title: 'Invoices & Payments',
    desc: 'Generate invoices, send via email/SMS, and collect payments with Stripe.',
  },
  {
    icon: 'git-network-outline',
    title: 'Team Collaboration',
    desc: 'Invite band members, assign roles, and track costs per event.',
  },
  {
    icon: 'share-social-outline',
    title: 'Social Media Hub - Coming Soon',
    desc: 'Schedule posts, track engagement, and manage comments across platforms.',
  },
  {
    icon: 'globe-outline',
    title: 'Hebrew Date Support',
    desc: 'Automatic Hebrew date calculation with full RTL Hebrew language support.',
  },
];

const pricingPlans = [
  {
    name: 'Lite',
    desc: 'For solo performers and small acts',
    price: '$59.99',
    period: '/month',
    features: [
      'Booking management',
      'Client CRM',
      'Team invites',
      'Invoice generation & sending',
      'Calendar sync',
      'Hebrew dates & RTL support',
      'File uploads',
    ],
    cta: 'Start Free Trial',
    popular: false,
  },
  {
    name: 'Full Platform',
    desc: 'For bands and serious professionals',
    price: '$89.99',
    period: '/month',
    features: [
      'Everything in Lite',
      'Accept credit card payments (Stripe)',
      'Payment links & tracking',
      'Expense tracking',
      'Profitability tracking',
      'Per-booking expense management',
      'Social media management - Coming Soon',
      'Multi-platform posting - Coming Soon',
      'Social media analytics - Coming Soon',
      'Priority support',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
] as const;

export function LandingScreen({ navigation }: Props) {
  const { palette, toggleMode } = useAppTheme();
  const styles = useMemo(() => buildLandingStyles(palette), [palette]);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scrollViewRef = useRef<ScrollView>(null);
  const [hasSwipedPricing, setHasSwipedPricing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sectionY, setSectionY] = useState({ features: 0, pricing: 0 });
  const swipeHintAnim = useRef(new Animated.Value(0)).current;
  const pricingCardWidth = Math.max(280, width - spacing.lg * 2 - 12);

  const goToGetStarted = () => {
    setMenuOpen(false);
    navigation.navigate('GetStarted');
  };

  const openLogin = () => {
    setMenuOpen(false);
    navigation.navigate('Login');
  };

  const openRegister = () => {
    setMenuOpen(false);
    navigation.navigate('Register');
  };

  const scrollToSection = (key: 'features' | 'pricing') => {
    const y = sectionY[key];
    setMenuOpen(false);
    requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, y - 12),
        animated: true,
      });
    });
  };

  useEffect(() => {
    if (hasSwipedPricing) {
      swipeHintAnim.stopAnimation();
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(swipeHintAnim, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(swipeHintAnim, {
          toValue: 0,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [hasSwipedPricing, swipeHintAnim]);

  const swipeHintTranslateX = swipeHintAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 10],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <LinearGradient
        colors={palette.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <Ionicons
              name="musical-notes"
              size={22}
              color={colors.primary}
            />
            <Text style={styles.brandName}>SimchaSync</Text>
          </View>
          <Pressable
            onPress={() => setMenuOpen(true)}
            style={({ pressed }) => [styles.hamburgerBtn, pressed && styles.hamburgerBtnPressed]}
            hitSlop={12}
            accessibilityLabel="Open menu"
          >
            <Ionicons name="menu" size={26} color={palette.hamburgerIcon} />
          </Pressable>
        </View>

        <ScrollView
          ref={scrollViewRef}
          style={styles.mainScroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.scrollInner}>
          <View style={styles.badge}>
            <Text style={styles.badgeSpark}>✦</Text>
            <Text style={styles.badgeText}>
              30-Day Free Trial - No Credit Card Required
            </Text>
          </View>

          <View style={styles.hero}>
            <Text style={styles.headline}>
              <Text style={styles.headlineMain}>Manage Your </Text>
              <Text style={styles.headlineAccent}>Simchas</Text>
            </Text>
            <Text style={styles.headlineMain}>Like a Pro</Text>
            <Text style={styles.description}>
              The all-in-one platform for Jewish musicians, singers & bands.
              {'\n'}Bookings, payments, invoices, and social media - synced.
            </Text>
          </View>

          <View style={styles.ctaRow}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryCta,
                pressed && styles.primaryCtaPressed,
              ]}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.primaryCtaText}>Start Free 30-Day Trial</Text>
              <Text style={styles.primaryCtaArrow}>→</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.secondaryCta,
                pressed && styles.secondaryCtaPressed,
              ]}
              onPress={() => navigation.navigate('GetStarted')}
            >
              <Text style={styles.secondaryCtaText}>See How It Works</Text>
            </Pressable>
          </View>

          <View
            style={styles.featuresSection}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionY((s) => ({ ...s, features: y }));
            }}
          >
            <Text style={styles.featuresHeading}>
              Everything You Need to Run Your Music Business
            </Text>
            <Text style={styles.featuresSubtitle}>
              From booking to getting paid - Simcha Sync handles it all.
            </Text>

            <View style={styles.featuresGrid}>
              {featureItems.map((item) => (
                <View key={item.title} style={styles.featureCard}>
                  <View style={styles.featureIconWrap}>
                    <Ionicons
                      name={item.icon}
                      size={16}
                      color={colors.primary}
                      style={styles.featureIcon}
                    />
                  </View>
                  <Text style={styles.featureCardTitle}>{item.title}</Text>
                  <Text style={styles.featureCardDesc}>{item.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          <View
            style={styles.pricingSection}
            onLayout={(e) => {
              const y = e.nativeEvent.layout.y;
              setSectionY((s) => ({ ...s, pricing: y }));
            }}
          >
            <Text style={styles.pricingHeading}>Simple, Transparent Pricing</Text>
            <Text style={styles.pricingSubtitle}>
              Start with a free 30-day trial. Full access, no credit card required.
            </Text>

            {!hasSwipedPricing && (
              <Animated.View
                style={[
                  styles.swipeHint,
                  {
                    transform: [{ translateX: swipeHintTranslateX }],
                    opacity: swipeHintAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.6, 1],
                    }),
                  },
                ]}
              >
                <Text style={styles.swipeHintText}>Swipe right</Text>
                <Ionicons name="arrow-forward" size={14} color={colors.primary} />
              </Animated.View>
            )}

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pricingStack}
              snapToInterval={pricingCardWidth + 12}
              decelerationRate="fast"
              onScroll={(event) => {
                const x = event.nativeEvent.contentOffset.x;
                if (x > 16 && !hasSwipedPricing) {
                  setHasSwipedPricing(true);
                }
              }}
              scrollEventThrottle={16}
            >
              {pricingPlans.map((plan) => (
                <View
                  key={plan.name}
                  style={[
                    styles.priceCard,
                    plan.popular && styles.priceCardPopular,
                    { width: pricingCardWidth },
                  ]}
                >
                  {plan.popular && (
                    <View style={styles.popularBadgeRow}>
                      <View style={styles.popularBadge}>
                        <Ionicons
                          name="star"
                          size={13}
                          color="#0F1115"
                        />
                        <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
                      </View>
                    </View>
                  )}

                  <Text
                    style={[styles.planTitle, !plan.popular && styles.planTitleNoBadge]}
                  >
                    {plan.name}
                  </Text>
                  <Text style={styles.planDesc}>{plan.desc}</Text>

                  <View style={styles.planPriceRow}>
                    <Text style={styles.planPrice}>{plan.price}</Text>
                    <Text style={styles.planPeriod}>{plan.period}</Text>
                  </View>

                  <View style={styles.planFeatures}>
                    {plan.features.map((feature, featureIndex) => {
                      const isComingSoon = feature.includes('Coming Soon');
                      const prev = featureIndex > 0 ? plan.features[featureIndex - 1] : '';
                      const isFirstComingSoon =
                        isComingSoon && !String(prev).includes('Coming Soon');
                      return (
                        <Fragment key={`${plan.name}-${feature}`}>
                          {isFirstComingSoon && (
                            <View style={styles.comingSoonDivider} />
                          )}
                          <View style={styles.planFeatureRow}>
                            <Ionicons
                              name="checkmark"
                              size={16}
                              color={isComingSoon ? palette.planFeatureCheckMuted : colors.primary}
                              style={styles.planFeatureIcon}
                            />
                            <Text
                              style={[
                                styles.planFeatureText,
                                isComingSoon && styles.planFeatureTextMuted,
                              ]}
                            >
                              {feature}
                            </Text>
                          </View>
                        </Fragment>
                      );
                    })}
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      plan.popular ? styles.planPrimaryBtn : styles.planSecondaryBtn,
                      pressed && styles.planBtnPressed,
                    ]}
                    onPress={() => navigation.navigate('Register')}
                  >
                    <Text
                      style={
                        plan.popular
                          ? styles.planPrimaryBtnText
                          : styles.planSecondaryBtnText
                      }
                    >
                      {plan.cta}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
          </View>
        </ScrollView>

        <Modal
          visible={menuOpen}
          animationType="fade"
          transparent
          onRequestClose={() => setMenuOpen(false)}
        >
          <View style={styles.menuOverlayRoot}>
            <Pressable
              style={styles.menuOverlayDim}
              onPress={() => setMenuOpen(false)}
              accessibilityLabel="Close menu"
            />
            <View
              style={[
                styles.menuPanel,
                {
                  width: Math.min(320, width * 0.82),
                  paddingTop: insets.top + 24,
                },
              ]}
            >
              <View style={styles.menuHeader}>
                <Text style={styles.menuPanelTitle}>Menu</Text>
                <Pressable
                  onPress={toggleMode}
                  style={({ pressed }) => [
                    styles.menuThemeBtn,
                    pressed && styles.menuItemPressed,
                  ]}
                  hitSlop={8}
                  accessibilityLabel={
                    palette.isDark ? 'Switch to light mode' : 'Switch to dark mode'
                  }
                >
                  <Ionicons
                    name={palette.isDark ? 'moon' : 'sunny'}
                    size={20}
                    color={palette.menuThemeIcon}
                  />
                </Pressable>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.menuItem,
                  pressed && styles.menuItemPressed,
                ]}
                onPress={() => scrollToSection('features')}
              >
                <Text style={styles.menuItemText}>Features</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.menuItem,
                  styles.menuItemLast,
                  pressed && styles.menuItemPressed,
                ]}
                onPress={() => scrollToSection('pricing')}
              >
                <Text style={styles.menuItemText}>Pricing</Text>
              </Pressable>
              <Pressable
                android_ripple={{ color: 'rgba(242, 176, 30, 0.22)' }}
                style={({ pressed }) => [
                  styles.menuLogInBtn,
                  pressed && styles.menuLogInBtnPressed,
                ]}
                onPress={openLogin}
                accessibilityRole="button"
              >
                <Text style={styles.menuLogInBtnText}>Log In</Text>
              </Pressable>

              <Pressable
                android_ripple={{ color: 'rgba(15, 17, 21, 0.2)' }}
                style={({ pressed }) => [
                  styles.menuCta,
                  pressed && styles.menuCtaPressed,
                ]}
                onPress={openRegister}
                accessibilityRole="button"
              >
                <Text style={styles.menuCtaText}>Start Free Trial</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}
