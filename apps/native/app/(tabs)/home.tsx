import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSelector } from 'react-redux';
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Award, Bot, Droplet, GraduationCap, Heart, HeartPulse, Phone, QrCode, Siren, Stethoscope, Timer, Users, Zap } from 'lucide-react-native';
import { api } from '@/lib/api';
import { RootState } from '@/lib/store';
import { AppScreen } from '@/components/AppScreen';
import { Group, Press, Row } from '@/components/ui/List';
import { colors, radius } from '@/lib/theme';
import { t } from '@/lib/i18n';
import { RESPONDER_ROLES } from '@/lib/roles';

export default function Home() {
  const user = useSelector((s: RootState) => s.auth.user);
  const router = useRouter();
  const [liveSos, setLiveSos] = useState<{ _id: string; status: string } | null>(null);
  const pulse = useSharedValue(1);

  // A live SOS survives app restarts: always offer the way back to it.
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      api.get('/emergencies/mine')
        .then(({ data }) => { if (alive) setLiveSos(data.emergency ?? null); })
        .catch(() => {});
      return () => { alive = false; };
    }, []),
  );

  useEffect(() => {
    pulse.set(liveSos ? withRepeat(withTiming(1.015, { duration: 900 }), -1, true) : withTiming(1));
  }, [liveSos, pulse]);
  const sosStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.get() }] }));

  const forYou = useForYou(user?.bloodType);
  const firstName = user?.name?.split(' ')[0];
  const isResponder = RESPONDER_ROLES.includes(user?.role ?? '');

  const openSos = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    router.push(liveSos ? '/emergency' : ({ pathname: '/emergency', params: { start: '1' } } as never));
  };

  const row = (path: string) => () => router.push(path as never);

  return (
    <AppScreen
      tone="dark"
      title={firstName ? t('Hello, {name}', { name: firstName }) : t('Hello')}
      subtitle={user?.bloodType ? t('Blood {type}', { type: user.bloodType }) : undefined}
      icon={<Heart size={20} color="#fff" fill="#fff" />}
    >
      {/* SOS stays the biggest, reddest thing in the app. */}
      <Animated.View style={sosStyle}>
        <Press
          onPress={openSos}
          scaleTo={0.96}
          style={styles.sosButton}
          accessibilityRole="button"
          accessibilityLabel={liveSos ? t('Open your live SOS') : t('Start SOS')}
          accessibilityHint={liveSos ? undefined : t('Starts a 3 second countdown you can cancel')}
        >
          <View style={styles.sosIcon}><Siren size={34} color={colors.destructive} /></View>
          <Text style={styles.sosLabel}>{liveSos ? t('Your SOS is live') : 'SOS'}</Text>
          <Text style={styles.sosHint}>
            {liveSos
              ? liveSos.status === 'pending' ? t('Alerting responders. Tap to follow.') : t('A responder is on the way. Tap to follow.')
              : t('Alerts certified responders near you. 3 s to cancel.')}
          </Text>
        </Press>
      </Animated.View>

      <Group>
        <Row first icon={<Phone size={18} color={colors.destructive} />} title={t('Emergency numbers & hospitals')} summary="127 · 112" onPress={row('/sos')} />
        <Row icon={<HeartPulse size={18} color={colors.destructive} />} title={t('First aid')} summary={t('Choking, bleeding, stroke, burns')} onPress={row('/first-aid')} />
        <Row icon={<Zap size={18} color={colors.warning} />} title={t('Defibrillators')} summary={t('Nearest public AEDs')} onPress={row('/aeds')} />
        <Row icon={<Timer size={18} color={colors.info} />} title={t('Safety check-in')} summary={t('Alerts your contact if you go quiet')} onPress={row('/checkin')} />
        {isResponder ? (
          <Row icon={<Siren size={18} color={colors.primaryStrong} />} title={t('Responder inbox')} summary={t('Go on duty, accept calls')} onPress={row('/responder-inbox')} />
        ) : null}
      </Group>

      <ForYou data={forYou} bloodType={user?.bloodType} missingContact={!!user && !user.emergencyContact} go={row} />

      <Group>
        <Row
          first
          icon={<QrCode size={18} color="#fff" />}
          tint={colors.primary}
          title={t('Bio Passport')}
          summary={t('One QR code with what a paramedic needs.')}
          onPress={row('/(tabs)/profile')}
        />
      </Group>

      <Group title={t('Services')}>
        <Row first icon={<Stethoscope size={18} color={colors.info} />} title={t('Doctors')} summary={t('Find a specialist')} onPress={row('/(tabs)/doctors')} />
        <Row icon={<Heart size={18} color={colors.destructive} />} title={t('Supply')} summary={t('Blood, organs, medicine')} onPress={row('/(tabs)/blood')} />
        <Row icon={<Bot size={18} color={colors.success} />} title={t('Assistant')} summary={t('Health questions')} onPress={row('/assistant')} />
        <Row icon={<Users size={18} color={colors.purple} />} title={t('Community')} summary={t('Support groups')} onPress={row('/(tabs)/community')} />
      </Group>

      {!isResponder && !forYou?.course ? (
        <Group>
          <Row
            first
            icon={<GraduationCap size={18} color={colors.primaryStrong} />}
            title={t('Be the first on scene')}
            summary={t('Pass the 20-minute CPR course and Vitalis can call you to an arrest next door.')}
            onPress={row('/(tabs)/training')}
          />
        </Group>
      ) : null}
    </AppScreen>
  );
}

// Red cells: which patients each donor type can give to.
const GIVES_TO: Record<string, string[]> = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};
const DAY = 86_400_000;

type Shortage = { id: string; bloodType: string; unitsAvailable: number; unitsNeeded: number; hospitalName: string | null };
type ForYouData = {
  shortages: Shortage[];
  course?: { slug: string; title: string; done: number; total: number };
  expiring?: { slug: string; badge: string; days: number };
};

/** What is worth a look today, from live data: blood the user can give, a course half done, a certificate running out. */
function useForYou(bloodType?: string) {
  const [data, setData] = useState<ForYouData | null>(null);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      // Each part is optional: one failing request hides its card, not the others.
      Promise.allSettled([
        api.get<Shortage[]>('/blood/critical'),
        api.get<{ id: string; slug: string; title: string; lessonCount: number }[]>('/training/courses'),
        api.get<{ courseId: string; completedLessonIds: string[]; completedAt?: string }[]>('/training/enrollments'),
        api.get<{ courseSlug: string; badgeLabel: string; expiresAt: string; revoked?: boolean }[]>('/training/certifications'),
      ]).then(([blood, courses, enrollments, certs]) => {
        if (!alive) return;
        const rows = <T,>(r: PromiseSettledResult<{ data: T[] }>): T[] => (r.status === 'fulfilled' && Array.isArray(r.value.data) ? r.value.data : []);
        const canGive = GIVES_TO[bloodType ?? ''] ?? [];
        const shortages = rows(blood)
          .filter((s) => canGive.includes(s.bloodType))
          // The user's own type first, then the biggest gap.
          .sort((a, b) => Number(b.bloodType === bloodType) - Number(a.bloodType === bloodType) || (b.unitsNeeded - b.unitsAvailable) - (a.unitsNeeded - a.unitsAvailable))
          .slice(0, 2);
        const list = rows(courses);
        const open = rows(enrollments).find((e) => !e.completedAt && e.completedLessonIds.length > 0);
        const openCourse = open && list.find((c) => c.id === open.courseId);
        const cert = rows(certs)
          .filter((c) => !c.revoked)
          .map((c) => ({ slug: c.courseSlug, badge: c.badgeLabel, days: Math.ceil((Date.parse(c.expiresAt) - Date.now()) / DAY) }))
          .sort((a, b) => a.days - b.days)[0];
        setData({
          shortages,
          course: openCourse ? { slug: openCourse.slug, title: openCourse.title, done: open.completedLessonIds.length, total: openCourse.lessonCount } : undefined,
          expiring: cert && cert.days <= 60 ? cert : undefined,
        });
      });
      return () => { alive = false; };
    }, [bloodType]),
  );
  return data;
}

function ForYou({ data, bloodType, missingContact, go }: { data: ForYouData | null; bloodType?: string; missingContact: boolean; go: (path: string) => () => void }) {
  const cards: React.ReactElement[] = [];
  if (data?.shortages.length && bloodType) {
    cards.push(
      <Row key="blood" first={!cards.length} icon={<Droplet size={18} color="#fff" fill="#fff" />} tint={colors.destructive}
        title={t('Your {type} blood can help today', { type: bloodType })} summary={t('Hospitals short of blood you can give')} onPress={go('/(tabs)/blood')}>
        {data.shortages.map((s) => (
          <Meter key={s.id} label={`${s.hospitalName ?? t('Hospital')} · ${s.bloodType}`} value={s.unitsAvailable} max={s.unitsNeeded} color={colors.destructive} />
        ))}
      </Row>,
    );
  }
  if (data?.course) {
    const c = data.course;
    cards.push(
      <Row key="course" first={!cards.length} icon={<GraduationCap size={18} color="#fff" />} tint={colors.primary}
        title={t('Continue: {course}', { course: c.title })} summary={t('{done} of {total} lessons', { done: c.done, total: c.total })} onPress={go(`/training/${c.slug}`)}>
        <Meter value={c.done} max={c.total} color={colors.primary} />
      </Row>,
    );
  }
  if (missingContact) {
    cards.push(
      <Row key="contact" first={!cards.length} icon={<Phone size={18} color="#fff" />} tint={colors.info}
        title={t('Add an emergency contact')} summary={t('They get an SMS with your location when you send an SOS.')} onPress={go('/(tabs)/profile')} />,
    );
  }
  if (data?.expiring) {
    const e = data.expiring;
    cards.push(
      <Row key="cert" first={!cards.length} icon={<Award size={18} color="#fff" />} tint={colors.warning}
        title={e.days > 0 ? t('{badge} expires in {days} days', { badge: e.badge, days: e.days }) : t('{badge} has expired', { badge: e.badge })}
        summary={t('A short refresher keeps you on call.')} onPress={go(`/training/${e.slug}`)} />,
    );
  }
  return cards.length ? <Group title={t('For you')}>{cards}</Group> : null;
}

/** A thin bar for "x of y", with an optional label line above it. */
function Meter({ label, value, max, color }: { label?: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <View style={styles.meter} accessible accessibilityLabel={`${label ? label + ': ' : ''}${value} / ${max}`}>
      {label ? (
        <View style={styles.meterRow}>
          <Text style={styles.meterLabel} numberOfLines={1}>{label}</Text>
          <Text style={styles.meterValue}>{value}/{max}</Text>
        </View>
      ) : null}
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sosButton: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 24,
    paddingVertical: 26,
    borderRadius: radius.xl,
    backgroundColor: colors.destructive,
  },
  sosIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  sosLabel: { color: '#fff', fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  sosHint: { color: 'rgba(255,255,255,0.92)', fontSize: 14, lineHeight: 19, textAlign: 'center' },
  meter: { gap: 5, marginTop: 8 },
  meterRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  meterLabel: { flex: 1, color: colors.foreground, fontSize: 13, fontWeight: '600' },
  meterValue: { color: colors.mutedForeground, fontSize: 13, fontVariant: ['tabular-nums'] },
  meterTrack: { height: 6, borderRadius: 3, backgroundColor: colors.muted, overflow: 'hidden' },
  meterFill: { height: 6, borderRadius: 3 },
});
