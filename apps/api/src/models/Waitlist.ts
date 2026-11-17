import { Schema, model } from 'mongoose';

export const WAITLIST_ROLE = ['citizen', 'medic'] as const;

// People who left an email or phone number on the website to hear when the app is out.
// `medic` = said they are a doctor, nurse or certified responder: someone to contact about verification.
const WaitlistSchema = new Schema({
  contact: { type: String, required: true, unique: true, maxlength: 120 },
  kind: { type: String, enum: ['email', 'phone'], required: true },
  role: { type: String, enum: WAITLIST_ROLE, required: true },
  lang: { type: String, enum: ['sq', 'en'], default: 'sq' },
}, { timestamps: true });

export const Waitlist = model('Waitlist', WaitlistSchema);
