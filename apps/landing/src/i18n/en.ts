// English copy for the home page. Albanian (sq.ts) mirrors every key.
export const en = {
  meta: {
    title: 'Vitalis · Help that lives on your street',
    description: 'When someone collapses, Vitalis calls the nearest trained responder and sends a second one for a defibrillator. Free, in Tirana first.',
  },
  nav: { getApp: 'Get the app', language: 'Language' },
  hero: {
    title: 'Help that lives on your street.',
    accent: 'on your street.',   // the phrase set in bold mint; must be part of the title
    lead: 'When someone collapses, Vitalis calls the nearest trained responder and sends a second one for a defibrillator, so help can start before the ambulance arrives.',
    note: 'Free to download. Tirana first.',
    cue: 'Watch how it works',
  },
  story: {
    beats: [
      {
        title: 'Someone collapses by the National Gallery.',
        accent: 'the National Gallery.',   // the phrase set in bold mint; must be part of the title
        body: 'Her friend presses SOS. Three seconds to cancel, then Vitalis knows exactly where she is, and that she is not breathing.',
      },
      {
        title: 'The nearest responder is already moving.',
        accent: 'already moving.',   // the phrase set in bold mint; must be part of the title
        body: 'Vitalis alerts certified responders close by, not the whole city. A nurse less than a kilometre away accepts first and is guided straight there.',
      },
      {
        title: 'A second runner brings the defibrillator.',
        accent: 'the defibrillator.',   // the phrase set in bold mint; must be part of the title
        body: 'On a cardiac arrest, another responder is sent past the closest public defibrillator, here on Skanderbeg Square, while the ambulance is still in traffic.',
      },
      {
        title: 'Help arrives first. The crew gets a handover.',
        accent: 'Help arrives first.',   // the phrase set in bold mint; must be part of the title
        body: 'Until then, the app coaches her friend through CPR at 110 beats a minute. When the ambulance arrives, the crew already knows her allergies, her medication and what happened.',
      },
    ],
    labels: { sos: 'SOS', aed: 'Defibrillator', r1: 'Responder', r2: 'Defibrillator runner' },
    // The chapter rail beside the city, one per beat above, and the words in the labels' distance read-outs.
    chapters: ['Alert', 'Responder', 'AED runner', 'Handover'],
    chaptersLabel: 'Story chapters',
    pause: 'Pause the animation',
    play: 'Play the animation',
    telemetry: { toPatient: 'to the patient', arrived: 'arrived', min: 'min', sinceAlert: 'since the alert' },
    credit: 'The real centre of Tirana, built from OpenStreetMap.',
  },
  app: {
    title: 'One app for the person in trouble, and the person who helps.',
    accent: 'the person who helps.',   // the phrase set in bold mint; must be part of the title
    lead: 'Vitalis is free for everyone. The same app that calls for help is the one responders answer with.',
    tabs: { label: 'Who the app is for', caller: 'Caller experience', responder: 'Responder experience' },
    caller: [
      { title: 'SOS, hands-free if needed', body: 'Press SOS, or say “Hey Vitalis” on Android. A hard fall can raise the alarm on its own if you don’t answer.' },
      { title: 'A CPR coach in your pocket', body: 'A steady beat and plain instructions until a responder or the ambulance takes over.' },
      { title: 'Your Medical ID, ready for the crew', body: 'Allergies, medication and conditions, handed over with the patient.' },
    ],
    responder: [
      { title: 'On duty when you’re free', body: 'Responders switch on duty and only hear about emergencies close by.' },
      { title: 'Guided to the patient, or to the defibrillator', body: 'Directions straight to the person. On a cardiac arrest, the second responder is sent past the nearest defibrillator first, with the code to its cabinet.' },
      { title: 'A handover for the ambulance crew', body: 'Allergies, medication, conditions and what has happened so far, ready when the crew arrives.' },
    ],
    // The beat you can try on the page: the pace the app keeps during CPR.
    cpr: { start: 'Start the beat', stop: 'Stop', unit: 'beats a minute', count: 'Compressions', note: 'The app pulses at this pace until help takes over.' },
    // A sample Medical ID, laid out like the real one (src/MedicalId.tsx). The person is the demo account, not a real patient.
    id: {
      sample: 'Sample', title: 'Medical ID', name: 'Elena D.', age: '29 years',
      blood: 'Blood type', allergies: 'Allergies', allergy: 'Penicillin · severe', contact: 'Emergency contact', contactValue: 'Mira D. · +355 6• ••• ••••',
      chosen: 'You choose what appears', logged: 'Every opening is logged',
    },
    callerAlt: 'The caller’s screen during an SOS: responders alerted, a call-the-ambulance button and a CPR pacing circle.',
    responderAlt: 'The responder’s screen: on duty, with an accepted cardiac arrest call, directions and the patient’s details.',
  },
  watch: {
    title: 'On your wrist, when your phone is out of reach.',
    accent: 'On your wrist,',   // the phrase set in bold mint; must be part of the title
    points: [
      'Hold SOS for three seconds. A countdown lets you cancel.',
      'If your resting heart rate stays dangerously high or low, the watch asks if you’re OK, and calls for help when you can’t answer.',
      'Your Medical ID and a direct line to 127, even offline.',
    ],
    platforms: 'Apple Watch and Wear OS.',
    // The two watch demos. They follow the watch app (apps/watch/README.md) and never send anything.
    demo: {
      note: 'Try both. Nothing is sent.',
      apple: {
        label: 'Apple Watch · SOS', aria: 'SOS: press and hold for three seconds (demo, nothing is sent)',
        hold: 'hold', holding: 'keep holding', sending: 'Sending SOS in', cancel: 'Cancel',
        sent: 'Now an SOS would go out with your location. This is a demo: nothing was sent.',
        cancelled: 'Cancelled. Nothing was sent.', again: 'Again',
        caption: 'Hold for three seconds. A three-second countdown still lets you cancel.',
      },
      wear: {
        label: 'Wear OS · Heart check', start: 'Simulate this reading', ok: 'I’m OK',
        silenced: 'Fine. The watch won’t ask again for 30 minutes.',
        sent: 'No answer: now a heart SOS would go out. This is a demo: nothing was sent.',
        caption: 'Resting heart rate at 150 or above, or 40 or below, for four minutes: the watch asks. No answer in 30 seconds sends an SOS.',
      },
    },
    // The heart check as the watch apps run it (apps/watch/README.md): 150 bpm at rest for 4 minutes, then 30 seconds to answer.
    vitals: { sample: 'Example', label: 'Resting heart rate', unit: 'bpm', held: 'for 4 minutes', ask: 'Are you OK?', after: 'No answer in 30 seconds sends an SOS.' },
    appleAlt: 'Vitalis on Apple Watch: the SOS button above the heart card.',
    wearAlt: 'Vitalis on a round Wear OS watch: the SOS button.',
  },
  responder: {
    title: 'Learn in the app. Certify with the Red Cross.',
    accent: 'Certify with the Red Cross.',   // the phrase set in bold mint; must be part of the title
    lead: 'The CPR and defibrillator course in the app is free and teaches the basics. It is not a certification: to respond to emergencies you complete hands-on training at the Red Cross centre and get certified there. Doctors and nurses apply with their credentials and are verified by our team.',
    steps: [
      { title: 'Learn in the app', body: 'Short lessons on CPR and using a defibrillator, and a quiz to show you’ve got it.' },
      { title: 'Train at the Red Cross', body: 'Hands-on training at the Red Cross centre. The app course alone does not certify you.' },
      { title: 'Get certified', body: 'You receive your certificate once you complete the Red Cross training.' },
      { title: 'Go on duty', body: 'Whenever you’re free, only for emergencies near you.' },
    ],
    // A sample of what a certified responder's credential shows. Not a real person or certificate number.
    card: { sample: 'Sample', role: 'Certified responder', name: 'Sample Responder', training: 'Training', trainingValue: 'Red Cross · CPR and defibrillator', number: 'Certificate no.', verified: 'Verified by Vitalis' },
  },
  orgs: {
    title: 'Make your building ready for a cardiac arrest.',
    accent: 'your building ready',   // the phrase set in bold mint; must be part of the title
    lead: 'For businesses, schools, gyms, hotels and public buildings.',
    items: [
      { title: 'Defibrillators that are ready', body: 'Yours on the Vitalis map, with pad expiry, battery level and every inspection on record.' },
      { title: 'Trained staff', body: 'Your team learns the basics in the app and gets certified through Red Cross training.' },
      { title: 'Help close by', body: 'Certified staff on duty are alerted to emergencies around your building.' },
      { title: 'A log nobody can quietly change', body: 'Every cabinet opening and every time its code is given out goes into Vitalis’s tamper-evident log.' },
    ],
    cta: 'Talk to us',
    // What Vitalis keeps on record for a defibrillator, with sample values.
    unit: {
      sample: 'Sample data', name: 'Skanderbeg Square', kind: 'Public defibrillator', ready: 'Ready',
      battery: 'Battery', pads: 'Pads expire', padsValue: 'Dec 2027', cabinet: 'Cabinet', cabinetValue: 'Closed', log: 'Cabinet log',
      entries: [['2 h ago', 'Battery 98%, reported by the cabinet'], ['6 days ago', 'Checked by an operator'], ['3 weeks ago', 'Door opened: code given to a responder']],
    },
  },
  trust: {
    title: 'Built for the worst minute of someone’s day.',
    accent: 'the worst minute',   // the phrase set in bold mint; must be part of the title
    items: [
      { title: 'Verified responders', body: 'Only people certified through Red Cross training, and verified doctors and nurses, can go on duty. The app course alone is not enough.' },
      { title: 'Never instead of 127', body: 'Vitalis brings help from nearby. It does not replace the ambulance: always call 127 or 112 too.' },
      { title: 'Your data stays yours', body: 'Your location is shared only during an SOS or while you’re on duty. Export or delete everything from the app.' },
    ],
    privacy: 'Read the privacy policy',
  },
  final: {
    title: 'Be ready for the minute that matters.',
    accent: 'Be ready',   // the phrase set in bold mint; must be part of the title
    lead: 'Download Vitalis. It takes a minute to set up. To become someone’s responder, take the app course, then certify at the Red Cross centre.',
  },
  waitlist: {
    title: 'Be the first to know',
    lead: 'The apps are on their way to the stores. Leave an email or a phone number and we’ll tell you when Vitalis is ready.',
    who: 'I am',
    citizen: 'A citizen',
    medic: 'A doctor, nurse or certified responder',
    contact: 'Email or phone number',
    placeholder: 'you@example.com or +355…',
    submit: 'Join the list',
    sending: 'Sending…',
    consent: 'Used only to tell you when Vitalis is ready and, for doctors, nurses and responders, to contact you about verification.',
    invalid: 'Enter an email address or a phone number.',
    error: 'That didn’t go through. Check your connection and try again.',
    done: 'You’re on the list. We’ll be in touch when Vitalis is ready.',
  },
  footer: {
    disclaimer: 'Vitalis does not replace emergency services. In an emergency, also call',
    or: 'or',
    privacy: 'Privacy',
    terms: 'Terms',
    verify: 'Check a certificate',
    map: 'Map data © OpenStreetMap contributors',
  },
  badges: { comingSoon: 'Coming soon to', download: 'Download on the', getIt: 'Get it on' },
};

export type Copy = typeof en;
