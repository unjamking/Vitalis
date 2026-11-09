import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as LiveActivity from 'expo-live-activity';
import { lightColors } from '@/lib/theme';

// A live SOS on the Lock Screen and in the Dynamic Island (iOS 16.2+), so the person who called for
// help can see it is coming without unlocking. Updated by the app while it runs; the ETA is a
// system timer, so it keeps counting down even after iOS suspends the app.
// ponytail: no push updates (needs APNs on a paid developer account); add `enablePushNotifications`
// to the plugin and send updates from the API when that exists.

type Shown = { title: string; subtitle?: string; etaAt?: number };

let current: { id: string; key: string } | null = null; // one SOS at a time; survives the screen remounting

const state = ({ title, subtitle, etaAt }: Shown): LiveActivity.LiveActivityState => ({
  title,
  subtitle,
  progressBar: etaAt ? { date: etaAt } : undefined,
  imageName: 'vitalis',
  dynamicIslandImageName: 'vitalis',
});

/** Keeps the Lock Screen SOS in step with the screen; `null` while there is nothing to show yet. */
export function useSosActivity(shown: (Shown & { ended: boolean }) | null) {
  const key = shown ? `${shown.title}|${shown.subtitle}|${shown.etaAt}|${shown.ended}` : '';
  useEffect(() => {
    if (Platform.OS !== 'ios' || !shown) return;
    try {
      if (shown.ended) {
        if (current) LiveActivity.stopActivity(current.id, state(shown));
        current = null;
      } else if (!current) {
        const id = LiveActivity.startActivity(state(shown), {
          backgroundColor: lightColors.destructive,
          titleColor: '#FFFFFF',
          subtitleColor: '#FFE9E9',
          progressViewTint: '#FFFFFF',
          progressViewLabelColor: '#FFFFFF',
          deepLinkUrl: '/emergency',
          timerType: 'digital',
          imagePosition: 'left',
          imageSize: { width: 40, height: 40 },
        });
        if (id) current = { id, key };
      } else if (current.key !== key) {
        LiveActivity.updateActivity(current.id, state(shown));
        current.key = key;
      }
    } catch {
      // Live Activities switched off in Settings, or an older iOS: the SOS itself is unaffected.
    }
    // `key` stands for `shown`: re-run only when what is displayed changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
