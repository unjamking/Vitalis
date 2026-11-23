import type { Copy } from './en';

// Albanian copy. DRAFT: pending native-speaker review, like the phone app's Albanian.
export const sq: Copy = {
  meta: {
    title: 'Vitalis · Ndihma që jeton në rrugën tënde',
    description: 'Kur dikush rrëzohet pa ndjenja, Vitalis thërret ndihmësin e trajnuar më të afërt dhe dërgon një të dytë me defibrilator. Falas, fillimisht në Tiranë.',
  },
  nav: { getApp: 'Shkarko aplikacionin', language: 'Gjuha' },
  hero: {
    title: 'Ndihma që jeton në rrugën tënde.',
    accent: 'në rrugën tënde.',   // the phrase set in bold mint; must be part of the title
    lead: 'Kur dikush rrëzohet pa ndjenja, Vitalis thërret ndihmësin e trajnuar më të afërt dhe dërgon një të dytë me defibrilator, që ndihma të nisë para se të mbërrijë ambulanca.',
    note: 'Falas. Fillimisht në Tiranë.',
    cue: 'Shiko si funksionon',
  },
  story: {
    beats: [
      {
        title: 'Dikush rrëzohet pranë Galerisë Kombëtare.',
        accent: 'Galerisë Kombëtare.',   // the phrase set in bold mint; must be part of the title
        body: 'Shoqja e saj shtyp SOS. Tre sekonda për ta anuluar, pastaj Vitalis e di saktësisht ku ndodhet dhe që ajo nuk merr frymë.',
      },
      {
        title: 'Ndihmësi më i afërt është tashmë në lëvizje.',
        accent: 'tashmë në lëvizje.',   // the phrase set in bold mint; must be part of the title
        body: 'Vitalis njofton ndihmësit e certifikuar aty pranë, jo gjithë qytetin. Një infermiere më pak se një kilometër larg pranon e para dhe udhëzohet drejt e atje.',
      },
      {
        title: 'Një ndihmës i dytë sjell defibrilatorin.',
        accent: 'defibrilatorin.',   // the phrase set in bold mint; must be part of the title
        body: 'Në një arrest kardiak, një ndihmës tjetër dërgohet te defibrilatori publik më i afërt, këtu në Sheshin Skënderbej, ndërsa ambulanca është ende në trafik.',
      },
      {
        title: 'Ndihma mbërrin e para. Ekipi merr gjithçka gati.',
        accent: 'Ndihma mbërrin e para.',   // the phrase set in bold mint; must be part of the title
        body: 'Deri atëherë, aplikacioni e udhëzon shoqen me masazhin e zemrës, 110 shtypje në minutë. Kur mbërrin ambulanca, ekipi i di tashmë alergjitë, ilaçet e saj dhe çfarë ndodhi.',
      },
    ],
    labels: { sos: 'SOS', aed: 'Defibrilator', r1: 'Ndihmës', r2: 'Ndihmës me defibrilator' },
    chapters: ['Alarmi', 'Ndihmësi', 'Defibrilatori', 'Dorëzimi'],
    chaptersLabel: 'Kapitujt e historisë',
    pause: 'Ndalo animacionin',
    play: 'Luaj animacionin',
    telemetry: { toPatient: 'larg pacientit', arrived: 'mbërriti', min: 'min', sinceAlert: 'nga alarmi' },
    credit: 'Qendra e vërtetë e Tiranës, ndërtuar nga OpenStreetMap.',
  },
  app: {
    title: 'Një aplikacion për atë që ka nevojë, dhe për atë që ndihmon.',
    accent: 'për atë që ndihmon.',   // the phrase set in bold mint; must be part of the title
    lead: 'Vitalis është falas për të gjithë. I njëjti aplikacion që thërret ndihmë është ai me të cilin përgjigjen ndihmësit.',
    tabs: { label: 'Për kë është aplikacioni', caller: 'Për atë që kërkon ndihmë', responder: 'Për ndihmësin' },
    caller: [
      { title: 'SOS, edhe pa duar', body: 'Shtyp SOS, ose thuaj “Hey Vitalis” në Android. Një rrëzim i fortë mund ta japë alarmin vetë nëse nuk përgjigjesh.' },
      { title: 'Një udhëzues për masazhin e zemrës', body: 'Një ritëm i qëndrueshëm dhe udhëzime të thjeshta derisa të marrë përsipër një ndihmës ose ambulanca.' },
      { title: 'ID-ja jote mjekësore, gati për ekipin', body: 'Alergjitë, ilaçet dhe sëmundjet, që i dorëzohen ekipit bashkë me pacientin.' },
    ],
    responder: [
      { title: 'Në detyrë kur je i lirë', body: 'Ndihmësit hyjnë në detyrë dhe njoftohen vetëm për urgjencat aty pranë.' },
      { title: 'I udhëzuar te pacienti, ose te defibrilatori', body: 'Udhëzime drejt e te personi. Në një arrest kardiak, ndihmësi i dytë dërgohet fillimisht te defibrilatori më i afërt, me kodin e kutisë së tij.' },
      { title: 'Një dorëzim për ekipin e ambulancës', body: 'Alergjitë, ilaçet, sëmundjet dhe çfarë ka ndodhur deri atëherë, gati kur mbërrin ekipi.' },
    ],
    cpr: { start: 'Nis ritmin', stop: 'Ndalo', unit: 'shtypje në minutë', count: 'Shtypje', note: 'Aplikacioni e mban këtë ritëm derisa ndihma të marrë përsipër.' },
    id: {
      sample: 'Shembull', title: 'ID mjekësore', name: 'Elena D.', age: '29 vjeç',
      blood: 'Grupi i gjakut', allergies: 'Alergji', allergy: 'Penicilinë · e rëndë', contact: 'Kontakti i urgjencës', contactValue: 'Mira D. · +355 6• ••• ••••',
      chosen: 'Ti zgjedh çfarë shfaqet', logged: 'Çdo hapje regjistrohet',
    },
    callerAlt: 'Ekrani i atij që kërkon ndihmë gjatë një SOS: ndihmësit e njoftuar, butoni për të thirrur ambulancën dhe rrethi që mban ritmin e masazhit të zemrës.',
    responderAlt: 'Ekrani i ndihmësit: në detyrë, me një thirrje për arrest kardiak të pranuar, udhëzimet dhe të dhënat e pacientit.',
  },
  watch: {
    title: 'Në kyçin e dorës, kur telefoni nuk është pranë.',
    accent: 'Në kyçin e dorës,',   // the phrase set in bold mint; must be part of the title
    points: [
      'Mbaj SOS për tre sekonda. Një numërim mbrapsht të lejon ta anulosh.',
      'Nëse rrahjet e zemrës në qetësi mbeten rrezikshëm të larta ose të ulëta, ora të pyet nëse je mirë dhe thërret ndihmë kur nuk mund të përgjigjesh.',
      'ID-ja jote mjekësore dhe një linjë e drejtpërdrejtë me 127, edhe pa internet.',
    ],
    platforms: 'Apple Watch dhe Wear OS.',
    demo: {
      note: 'Provoji të dyja. Nuk dërgohet asgjë.',
      apple: {
        label: 'Apple Watch · SOS', aria: 'SOS: shtyp dhe mbaj për tre sekonda (demonstrim, nuk dërgohet asgjë)',
        hold: 'mbaj', holding: 'vazhdo ta mbash', sending: 'SOS dërgohet pas', cancel: 'Anulo',
        sent: 'Tani do të dërgohej një SOS me vendndodhjen tënde. Ky është demonstrim: nuk u dërgua asgjë.',
        cancelled: 'U anulua. Nuk u dërgua asgjë.', again: 'Sërish',
        caption: 'Mbaje për tre sekonda. Një numërim mbrapsht prej tre sekondash të lejon ende ta anulosh.',
      },
      wear: {
        label: 'Wear OS · Kontrolli i zemrës', start: 'Simulo këtë lexim', ok: 'Jam mirë',
        silenced: 'Në rregull. Ora nuk të pyet përsëri për 30 minuta.',
        sent: 'Pa përgjigje: tani do të dërgohej një SOS për zemrën. Ky është demonstrim: nuk u dërgua asgjë.',
        caption: 'Rrahjet e zemrës në qetësi 150 ose më shumë, ose 40 ose më pak, për katër minuta: ora të pyet. Pa përgjigje për 30 sekonda dërgohet SOS.',
      },
    },
    vitals: { sample: 'Shembull', label: 'Rrahjet e zemrës në qetësi', unit: 'rrahje/min', held: 'për 4 minuta', ask: 'A je mirë?', after: 'Pa përgjigje për 30 sekonda, dërgohet një SOS.' },
    appleAlt: 'Vitalis në Apple Watch: butoni SOS mbi kartën e zemrës.',
    wearAlt: 'Vitalis në një orë të rrumbullakët Wear OS: butoni SOS.',
  },
  responder: {
    title: 'Mëso në aplikacion. Certifikohu te Kryqi i Kuq.',
    accent: 'Certifikohu te Kryqi i Kuq.',   // the phrase set in bold mint; must be part of the title
    lead: 'Kursi i masazhit të zemrës dhe i defibrilatorit në aplikacion është falas dhe të mëson bazat. Ai nuk është certifikim: për t’iu përgjigjur urgjencave duhet të kryesh trajnimin praktik në qendrën e Kryqit të Kuq dhe të certifikohesh atje. Mjekët dhe infermierët aplikojnë me dokumentet e tyre dhe verifikohen nga ekipi ynë.',
    steps: [
      { title: 'Mëso në aplikacion', body: 'Mësime të shkurtra për masazhin e zemrës dhe përdorimin e defibrilatorit, dhe një test për të treguar që i ke kuptuar.' },
      { title: 'Trajnohu te Kryqi i Kuq', body: 'Trajnim praktik në qendrën e Kryqit të Kuq. Vetëm kursi në aplikacion nuk të certifikon.' },
      { title: 'Merr certifikatën', body: 'Certifikatën e merr pasi të përfundosh trajnimin e Kryqit të Kuq.' },
      { title: 'Hyr në detyrë', body: 'Kur je i lirë, vetëm për urgjencat pranë teje.' },
    ],
    card: { sample: 'Shembull', role: 'Ndihmës i certifikuar', name: 'Ndihmës Shembull', training: 'Trajnimi', trainingValue: 'Kryqi i Kuq · masazh zemre dhe defibrilator', number: 'Nr. i certifikatës', verified: 'Verifikuar nga Vitalis' },
  },
  orgs: {
    title: 'Bëje ndërtesën tënde gati për një arrest kardiak.',
    accent: 'ndërtesën tënde gati',   // the phrase set in bold mint; must be part of the title
    lead: 'Për biznese, shkolla, palestra, hotele dhe ndërtesa publike.',
    items: [
      { title: 'Defibrilatorë gati për përdorim', body: 'Të tutë në hartën e Vitalis, me datën e skadimit të elektrodave, nivelin e baterisë dhe çdo kontroll të regjistruar.' },
      { title: 'Stafi i trajnuar', body: 'Ekipi yt mëson bazat në aplikacion dhe certifikohet përmes trajnimit të Kryqit të Kuq.' },
      { title: 'Ndihmë pranë', body: 'Stafi i certifikuar në shërbim njoftohet për emergjencat rreth ndërtesës tënde.' },
      { title: 'Një regjistër që nuk ndryshohet fshehurazi', body: 'Çdo hapje e kutisë dhe çdo herë që jepet kodi i saj shkon në regjistrin e mbrojtur të Vitalis.' },
    ],
    cta: 'Na shkruani',
    unit: {
      sample: 'Të dhëna shembull', name: 'Sheshi Skënderbej', kind: 'Defibrilator publik', ready: 'Gati',
      battery: 'Bateria', pads: 'Elektrodat skadojnë', padsValue: 'Dhj 2027', cabinet: 'Kutia', cabinetValue: 'E mbyllur', log: 'Regjistri i kutisë',
      entries: [['para 2 orësh', 'Bateria 98%, raportuar nga kutia'], ['para 6 ditësh', 'Kontrolluar nga një operator'], ['para 3 javësh', 'Dera u hap: kodi iu dha një ndihmësi']],
    },
  },
  trust: {
    title: 'Ndërtuar për minutën më të vështirë të ditës së dikujt.',
    accent: 'minutën më të vështirë',   // the phrase set in bold mint; must be part of the title
    items: [
      { title: 'Ndihmës të verifikuar', body: 'Vetëm njerëz të certifikuar përmes trajnimit të Kryqit të Kuq, dhe mjekë e infermierë të verifikuar, mund të hyjnë në detyrë. Vetëm kursi në aplikacion nuk mjafton.' },
      { title: 'Asnjëherë në vend të 127', body: 'Vitalis sjell ndihmë nga afër. Nuk e zëvendëson ambulancën: telefono gjithmonë edhe 127 ose 112.' },
      { title: 'Të dhënat e tua mbeten të tuat', body: 'Vendndodhja jote ndahet vetëm gjatë një SOS ose kur je në detyrë. Mund t’i eksportosh ose fshish të gjitha nga aplikacioni.' },
    ],
    privacy: 'Lexo politikën e privatësisë',
  },
  final: {
    title: 'Ji gati për minutën që ka rëndësi.',
    accent: 'Ji gati',   // the phrase set in bold mint; must be part of the title
    lead: 'Shkarko Vitalis. Duhet një minutë për ta përgatitur. Për t’u bërë ndihmësi i dikujt, bëj kursin në aplikacion, pastaj certifikohu në qendrën e Kryqit të Kuq.',
  },
  waitlist: {
    title: 'Mësoje i pari',
    lead: 'Aplikacionet janë rrugës për në dyqane. Lër një email ose një numër telefoni dhe të njoftojmë kur Vitalis të jetë gati.',
    who: 'Unë jam',
    citizen: 'Qytetar',
    medic: 'Mjek, infermier ose ndihmës i certifikuar',
    contact: 'Email ose numër telefoni',
    placeholder: 'ti@shembull.com ose +355…',
    submit: 'Regjistrohu në listë',
    sending: 'Po dërgohet…',
    consent: 'Përdoret vetëm për të të njoftuar kur Vitalis të jetë gati dhe, për mjekët, infermierët dhe ndihmësit, për të të kontaktuar për verifikimin.',
    invalid: 'Shkruaj një adresë email ose një numër telefoni.',
    error: 'Nuk u dërgua. Kontrollo lidhjen dhe provo sërish.',
    done: 'Je në listë. Do të të njoftojmë kur Vitalis të jetë gati.',
  },
  footer: {
    disclaimer: 'Vitalis nuk i zëvendëson shërbimet e urgjencës. Në urgjencë, telefono edhe',
    or: 'ose',
    privacy: 'Privatësia',
    terms: 'Kushtet',
    verify: 'Verifiko një certifikatë',
    map: 'Të dhënat e hartës © kontribuuesit e OpenStreetMap',
  },
  badges: { comingSoon: 'Së shpejti në', download: 'Shkarko nga', getIt: 'Merre në' },
};
