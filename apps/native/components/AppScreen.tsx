import { ReactNode, useEffect, useState } from 'react';
import { ScrollViewProps, StyleSheet, Text, View, type ViewProps } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  Easing, Extrapolation, FadeInDown, interpolate, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { colors, radius } from '@/lib/theme';

// Kept for callers; every screen now shares the welcome screen's deep green, except emergencies (red).
type Tone = 'primary' | 'critical' | 'info' | 'purple' | 'success' | 'dark';

interface AppScreenProps {
  tone?: Tone;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
  bodyStyle?: ViewProps['style']; // the View's own type: shared ViewStyle is widened by web typings
  headerContent?: ReactNode;
  scrollProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
  /** Accepted for older callers; the header is always the slim one. */
  compact?: boolean;
}

/**
 * The app's page: a deep green backdrop (like the welcome screen) carrying the title, with the
 * content's white cards rising over its rounded edge onto the off-white page. Scrolling carries the
 * backdrop and big title away and a slim bar with the title (and the page's action) takes over,
 * the way iOS large titles collapse.
 */
export function AppScreen({
  tone = 'primary',
  title,
  subtitle,
  icon,
  action,
  children,
  footer,
  scroll = true,
  contentContainerStyle,
  bodyStyle,
  headerContent,
  scrollProps,
}: AppScreenProps) {
  const insets = useSafeAreaInsets();
  const ground = tone === 'critical' ? colors.destructive : colors.header;
  // The backdrop ends a little below the header, so the first card overlaps its edge.
  const [backdropH, setBackdropH] = useState(insets.top + 120);

  // Fade and rise in once, when the screen opens. Not on every focus: coming back to a page
  // (Back, swipe-back) should find it exactly as it was. Tab switches cross-fade in the tab bar.
  const appear = useSharedValue(0);
  useEffect(() => { appear.set(withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) })); }, [appear]);
  // Collapsing title: the big one fades as it slides under the bar, the bar's small one fades in.
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.set(e.contentOffset.y); });
  const [collapsed, setCollapsed] = useState(false); // only so the bar's action is tappable when shown
  useAnimatedReaction(() => scrollY.get() > COLLAPSE_AT, (now, before) => { if (now !== before) scheduleOnRN(setCollapsed, now); });
  const backdropMove = useAnimatedStyle(() => ({ transform: [{ translateY: -scrollY.get() }] }));
  const barIn = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.get(), [COLLAPSE_AT - 16, COLLAPSE_AT + 8], [0, 1], Extrapolation.CLAMP) }));

  const headerIn = useAnimatedStyle(() => ({
    opacity: (0.4 + appear.get() * 0.6) * interpolate(scrollY.get(), [0, COLLAPSE_AT], [1, 0], Extrapolation.CLAMP),
  }));
  const contentIn = useAnimatedStyle(() => ({ opacity: appear.get(), transform: [{ translateY: (1 - appear.get()) * 10 }] }));

  const body = (
    <View style={[styles.body, !scroll && styles.fill, bodyStyle]}>
      <Animated.View
        style={[styles.header, headerIn]}
        onLayout={(e) => setBackdropH(insets.top + 10 + e.nativeEvent.layout.y + e.nativeEvent.layout.height + 36)}
      >
        <View style={styles.headerRow}>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <View style={styles.headerText}>
            <Text style={styles.title} numberOfLines={2} accessibilityRole="header">{title}</Text>
            {subtitle ? <Text style={styles.subtitle} numberOfLines={2}>{subtitle}</Text> : null}
          </View>
          {action ? <View>{action}</View> : null}
        </View>
        {headerContent ? <View style={styles.headerContent}>{headerContent}</View> : null}
      </Animated.View>
      <Animated.View style={[styles.content, !scroll && styles.fill, contentIn]}>{children}</Animated.View>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {/* Reaches far above the screen, so pulling down past the top still shows green. */}
      <Animated.View pointerEvents="none" style={[styles.backdrop, { height: backdropH + OVERSCROLL, backgroundColor: ground }, backdropMove]}>
        <View style={styles.glow} />
      </Animated.View>
      <SafeAreaView style={styles.fill} edges={['top', 'left', 'right']}>
        {scroll ? (
          <Animated.ScrollView
            contentContainerStyle={[styles.scroll, contentContainerStyle]}
            showsVerticalScrollIndicator={false}
            {...scrollProps}
            onScroll={onScroll}
            scrollEventThrottle={16}
          >
            {body}
          </Animated.ScrollView>
        ) : (
          body
        )}
        {footer ? (
          <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.footerSafe}>
            <Animated.View entering={FadeInDown.duration(240)} style={styles.footer}>{footer}</Animated.View>
          </SafeAreaView>
        ) : null}
      </SafeAreaView>
      {scroll ? (
        <Animated.View
          pointerEvents={collapsed ? 'box-none' : 'none'}
          style={[styles.bar, { height: insets.top + BAR, paddingTop: insets.top, backgroundColor: ground }, barIn]}
          accessibilityElementsHidden={!collapsed}
          importantForAccessibility={collapsed ? 'auto' : 'no-hide-descendants'}
        >
          <Text style={styles.barTitle} numberOfLines={1}>{title}</Text>
          {action ? <View style={styles.barAction}>{action}</View> : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const BAR = 52; // the slim bar under the status bar
const COLLAPSE_AT = 44; // scroll distance at which the big title has gone under the bar
const OVERSCROLL = 600;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  backdrop: {
    position: 'absolute',
    top: -OVERSCROLL,
    left: 0,
    right: 0,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
  },
  // One soft light in the corner, like the welcome screen: depth without decoration.
  glow: {
    position: 'absolute',
    top: OVERSCROLL - 140,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#FFFFFF',
    opacity: 0.07,
  },
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 64,
  },
  barTitle: { color: '#fff', fontSize: 17, fontWeight: '700', letterSpacing: -0.2 },
  barAction: { position: 'absolute', right: 16, bottom: 4 },
  scroll: { paddingTop: 10, paddingBottom: 136 },
  body: { gap: 16, paddingHorizontal: 16 },
  header: { paddingTop: 6, paddingBottom: 10, gap: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  headerText: { flex: 1, gap: 2 },
  title: { color: '#fff', fontSize: 26, lineHeight: 31, fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { color: 'rgba(255,255,255,0.78)', fontSize: 14, lineHeight: 19 },
  headerContent: { borderRadius: radius.lg, padding: 14, backgroundColor: 'rgba(255,255,255,0.12)' },
  content: { gap: 14 },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.chrome,
  },
  footerSafe: { backgroundColor: colors.chrome },
});
