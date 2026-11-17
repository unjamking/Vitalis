import { Router } from 'express';
import { z } from 'zod';
import { authRequired } from '../../middleware/auth';
import { allow } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import { Waitlist, WAITLIST_ROLE } from '../../models/Waitlist';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// An email as typed (lower-cased), or a phone number reduced to + and digits. null = neither.
export const normalise = (raw: string): { contact: string; kind: 'email' | 'phone' } | null => {
  const s = raw.trim();
  if (EMAIL.test(s)) return { contact: s.toLowerCase(), kind: 'email' };
  const digits = s.replace(/[\s().-]/g, '');
  return /^\+?\d{8,15}$/.test(digits) ? { contact: digits, kind: 'phone' } : null;
};

const joinSchema = z.object({
  contact: z.string().trim().min(6).max(120).refine(s => normalise(s) !== null, { message: 'Enter an email address or a phone number' }),
  role: z.enum(WAITLIST_ROLE),
  lang: z.enum(['sq', 'en']).optional(),
  website: z.string().max(200).optional(), // a field people never see; only scripts fill it in
}).strict();

// Public: the website's waiting list. No sign-in, so it is rate-limited where it is mounted (app.ts).
export const waitlistRoutes = Router();
waitlistRoutes.post('/', validate(joinSchema), async (req, res, next) => {
  try {
    const { role, lang, website } = req.body as z.infer<typeof joinSchema>;
    // Same answer whether the contact is new, already listed, or a bot: nobody learns who signed up.
    if (!website) {
      const { contact, kind } = normalise(req.body.contact)!;
      await Waitlist.updateOne({ contact }, { $set: { kind, role, ...(lang ? { lang } : {}) } }, { upsert: true });
    }
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

// Administrators: who to tell when the app is out.
export const adminWaitlistRoutes = Router();
adminWaitlistRoutes.use(authRequired, allow('admin'));
adminWaitlistRoutes.get('/', async (_req, res, next) => {
  try {
    // ponytail: newest 2000, no paging; page it when the list outgrows one export.
    const list = await Waitlist.find().sort('-createdAt').limit(2000).lean();
    res.json(list.map((w: any) => ({ contact: w.contact, kind: w.kind, role: w.role, lang: w.lang, createdAt: w.createdAt })));
  } catch (e) { next(e); }
});
