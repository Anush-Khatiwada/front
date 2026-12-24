// In-memory demo data for the Sahara frontend preview.
// Active only when DJANGO_API_URL is not configured — mirrors the DRF shapes.

import type {
  Availability,
  BilingualText,
  Booking,
  CrisisResource,
  Exercise,
  ExerciseCompletion,
  JournalEntry,
  OnboardingQuestion,
  OnboardingResponse,
  Professional,
  ProfessionalDetail,
  Speciality,
  SupportTopic,
  TalkRequest,
  User,
} from "@/lib/types";

export type LocalizedFixture<T = string> = { en: T; ne?: T };

type DemoSpeciality = Omit<Speciality, "name"> & { name: BilingualText };
type DemoProfessionalDetail = Omit<
  ProfessionalDetail,
  "headline" | "bio" | "specialities"
> & {
  headline: BilingualText;
  bio: BilingualText;
  specialities: DemoSpeciality[];
};
type DemoCrisisResource = Omit<CrisisResource, "description"> & {
  description: BilingualText;
};
type DemoSupportTopic = Omit<SupportTopic, "title" | "body"> & {
  title: BilingualText;
  body: BilingualText;
};
type DemoExercise = Omit<Exercise, "title" | "description" | "steps"> & {
  title: BilingualText;
  description: BilingualText;
  steps: LocalizedFixture<string[]>;
};

// ---------- specialities ----------

export const specialities: DemoSpeciality[] = [
  { id: 1, slug: "anxiety", name: { en: "Anxiety & stress", ne: "चिन्ता र तनाव" } },
  { id: 2, slug: "depression", name: { en: "Depression & low mood", ne: "मनस्तनाव" } },
  { id: 3, slug: "relationships", name: { en: "Relationships", ne: "सम्बन्ध" } },
  { id: 4, slug: "couples", name: { en: "Couples therapy", ne: "दम्पती परामर्श" } },
  { id: 5, slug: "trauma", name: { en: "Trauma & grief", ne: "घाव र शोक" } },
  { id: 6, slug: "work-stress", name: { en: "Work & burnout", ne: "काम र थकान" } },
  { id: 7, slug: "youth", name: { en: "Youth & students", ne: "युवा र विद्यार्थी" } },
  { id: 8, slug: "family", name: { en: "Family counselling", ne: "परिवार परामर्श" } },
];

// ---------- professionals ----------

interface ProSeed {
  profile: DemoProfessionalDetail;
  password?: string;
}

export const professionals: ProSeed[] = [
  {
    profile: {
      id: 1,
      display_name: "Dr. Anjali Sharma",
      photo: null,
      headline: {
        en: "Clinical psychologist — anxiety, relationships and life transitions",
        ne: "क्लिनिकल साइकोलोजिस्ट — चिन्ता, सम्बन्ध र जीवनका परिवर्तनहरू",
      },
      bio: {
        en: "I have spent nine years helping young adults and couples in Kathmandu navigate anxiety, relationship strain and the pressure of big life decisions. My approach is warm, practical and evidence-based (CBT and ACT). Sessions with me are a space to think out loud without judgement.",
        ne: "म नौ वर्षदेखि काठमाडौंमा युवा तथा दम्पतीहरूलाई चिन्ता, सम्बन्धको तनाव र ठूला निर्णयहरू व्यवस्थापन गर्न सहयोग गर्दै आएकी छु।",
      },
      specialities: [specialities[0], specialities[2], specialities[5]],
      languages: ["en", "ne"],
      years_experience: 9,
      session_rate: "2500",
      offers_free_intro: true,
      session_types: ["video", "audio", "chat"],
      availability: [
        { id: 11, day_of_week: 0, start_time: "10:00:00", end_time: "13:00:00" },
        { id: 12, day_of_week: 2, start_time: "16:00:00", end_time: "19:00:00" },
        { id: 13, day_of_week: 4, start_time: "10:00:00", end_time: "12:00:00" },
        { id: 14, day_of_week: 6, start_time: "11:00:00", end_time: "14:00:00" },
      ],
      is_accepting_clients: true,
    },
  },
  {
    profile: {
      id: 2,
      display_name: "Rajesh Gurung",
      photo: null,
      headline: {
        en: "Counsellor — couples and family therapy in Nepali or English",
        ne: "काउन्सेलर — नेपाली वा अङ्ग्रेजीमा दम्पती तथा परिवार उपचार",
      },
      bio: {
        en: "Six years of couple and family counselling, including work with joint families navigating in-law dynamics, communication breakdowns and trust repair. I work mostly in Nepali and believe small, consistent changes beat dramatic ones.",
        ne: "छ वर्षको दम्पती तथा परिवार परामर्शको अनुभव। म मुख्यतया नेपालीमा काम गर्छु।",
      },
      specialities: [specialities[3], specialities[7], specialities[2]],
      languages: ["ne", "en"],
      years_experience: 6,
      session_rate: "1800",
      offers_free_intro: false,
      session_types: ["video", "audio"],
      availability: [
        { id: 21, day_of_week: 1, start_time: "09:00:00", end_time: "12:00:00" },
        { id: 22, day_of_week: 3, start_time: "14:00:00", end_time: "18:00:00" },
        { id: 23, day_of_week: 5, start_time: "09:00:00", end_time: "11:00:00" },
      ],
      is_accepting_clients: true,
    },
  },
  {
    profile: {
      id: 3,
      display_name: "Sita Karki",
      photo: null,
      headline: {
        en: "Student counsellor — exam stress, low mood and burnout",
        ne: "विद्यार्थी काउन्सेलर — परीक्षाको तनाव, खिन्नता र थकान",
      },
      bio: {
        en: "I support students through SEE, +2 and university pressure, homesickness and the dip in motivation that creeps in mid-semester. Expect practical tools for sleep, study routines and self-talk, plus someone who actually listens.",
        ne: "म विद्यार्थीहरूलाई परीक्षाको दबाब, घुर्ने बानी र प्रेरणाको कमी व्यवस्थापन गर्न सहयोग गर्छु।",
      },
      specialities: [specialities[6], specialities[0], specialities[1]],
      languages: ["en", "ne"],
      years_experience: 4,
      session_rate: "1200",
      offers_free_intro: true,
      session_types: ["video", "chat"],
      availability: [
        { id: 31, day_of_week: 0, start_time: "07:00:00", end_time: "10:00:00" },
        { id: 32, day_of_week: 2, start_time: "07:00:00", end_time: "09:00:00" },
        { id: 33, day_of_week: 4, start_time: "07:00:00", end_time: "09:00:00" },
        { id: 34, day_of_week: 5, start_time: "15:00:00", end_time: "18:00:00" },
      ],
      is_accepting_clients: true,
    },
  },
  {
    profile: {
      id: 4,
      display_name: "Dr. Bikash Shrestha",
      photo: null,
      headline: {
        en: "Psychiatrist-adjacent counselling — trauma-informed care",
        ne: "घाव-उन्मुख परामर्श सेवा",
      },
      bio: {
        en: "Twelve years working with trauma survivors, grief and disaster-related stress, including post-earthquake and post-flood community programmes. I move at your pace — nothing is forced and every story is treated with care.",
        ne: "बाह्र वर्ष घाव पीडित, शोक र विपद् सम्बन्धी तनावसँग काम गरेको अनुभव।",
      },
      specialities: [specialities[4], specialities[1], specialities[5]],
      languages: ["en", "ne"],
      years_experience: 12,
      session_rate: "3200",
      offers_free_intro: false,
      session_types: ["video", "audio"],
      availability: [
        { id: 41, day_of_week: 1, start_time: "17:00:00", end_time: "20:00:00" },
        { id: 42, day_of_week: 3, start_time: "17:00:00", end_time: "20:00:00" },
        { id: 43, day_of_week: 6, start_time: "08:00:00", end_time: "11:00:00" },
      ],
      is_accepting_clients: true,
    },
  },
  {
    profile: {
      id: 5,
      display_name: "Maya Tamang",
      photo: null,
      headline: {
        en: "Relationship & self-esteem counselling — low-cost sessions",
        ne: "सम्बन्ध र आत्मविश्वास परामर्श — कम खर्चका सत्रहरू",
      },
      bio: {
        en: "I keep my rates low so that counselling stays reachable. Much of my work is with people feeling stuck — in a relationship, a job, or a version of themselves they no longer recognise. Kind, direct, and always practical.",
        ne: "म आफ्नो शुल्क कम राख्छु ताकि परामर्श सबैको पहुँचमा पुगोस्।",
      },
      specialities: [specialities[2], specialities[1], specialities[0]],
      languages: ["ne", "en"],
      years_experience: 3,
      session_rate: "800",
      offers_free_intro: true,
      session_types: ["video", "chat"],
      availability: [
        { id: 51, day_of_week: 0, start_time: "18:00:00", end_time: "21:00:00" },
        { id: 52, day_of_week: 1, start_time: "18:00:00", end_time: "21:00:00" },
        { id: 53, day_of_week: 4, start_time: "18:00:00", end_time: "20:00:00" },
      ],
      is_accepting_clients: true,
    },
  },
  {
    profile: {
      id: 6,
      display_name: "Aarati Poudel",
      photo: null,
      headline: {
        en: "Workplace mental health — burnout, boundaries, career anxiety",
        ne: "कार्यस्थल मानसिक स्वास्थ्य — थकान, सीमाहरू, करियर चिन्ता",
      },
      bio: {
        en: "Former HR lead turned counsellor. I help professionals in Kathmandu's tech and corporate scene untangle burnout, difficult managers and the fear of falling behind. Sessions available early morning or late evening.",
        ne: "पूर्व HR प्रमुख, अहिले काउन्सेलर। म काठमाडौंका पेशागत व्यक्तिहरूलाई थकान र करियरको चिन्ता व्यवस्थापन गर्न मद्दत गर्छु।",
      },
      specialities: [specialities[5], specialities[0]],
      languages: ["en", "ne"],
      years_experience: 7,
      session_rate: "2200",
      offers_free_intro: false,
      session_types: ["video", "audio", "chat"],
      availability: [
        { id: 61, day_of_week: 2, start_time: "06:00:00", end_time: "09:00:00" },
        { id: 62, day_of_week: 3, start_time: "19:00:00", end_time: "22:00:00" },
        { id: 63, day_of_week: 5, start_time: "16:00:00", end_time: "19:00:00" },
      ],
      is_accepting_clients: true,
    },
  },
];

export function verifiedProfessionals(): ProSeed[] {
  return professionals; // all seeds are verified & accepting clients
}

export function findProfessional(id: number): DemoProfessionalDetail | null {
  return professionals.find((p) => p.profile.id === id)?.profile ?? null;
}

// ---------- crisis resources (published Nepal helplines; replace via backend in live mode) ----------

export const crisisResources: DemoCrisisResource[] = [
  {
    id: 1,
    name: "TUTH Suicide Prevention Hotline",
    phone: "9840021605",
    alt_phone: "",
    description: {
      en: "Free suicide-prevention helpline run by Teaching Hospital. Trained responders, day and night.",
      ne: "शिक्षण अस्पतालद्वारा सञ्चालित निःशुल्क आत्महत्या रोकथाम हेल्पलाइन।",
    },
    region: "Nationwide",
    is_24_7: true,
    priority: 1,
  },
  {
    id: 2,
    name: "CMC Nepal Mental Health Helpline",
    phone: "16600196666",
    alt_phone: "",
    description: {
      en: "Counselling and referral helpline by Centre for Mental Health & Counselling Nepal.",
      ne: "सीएमसी नेपालद्वारा सञ्चालित परामर्श तथा रेफरल हेल्पलाइन।",
    },
    region: "Nationwide",
    is_24_7: true,
    priority: 2,
  },
  {
    id: 3,
    name: "Nepal Police Emergency",
    phone: "100",
    alt_phone: "",
    description: {
      en: "If someone is in immediate physical danger, call the police emergency line first.",
      ne: "यदि कसैको तत्काल शारीरिक खतरा छ भने पहिले प्रहरी आपतकालीन नम्बरमा फोन गर्नुहोस्।",
    },
    region: "Nationwide",
    is_24_7: true,
    priority: 3,
  },
  {
    id: 4,
    name: "Ambulance / Emergency Medical",
    phone: "102",
    alt_phone: "",
    description: {
      en: "National ambulance dispatch for medical emergencies.",
      ne: "चिकित्सा आपतकालीन अवस्थाका लागि राष्ट्रिय एम्बुलेन्स सेवा।",
    },
    region: "Nationwide",
    is_24_7: true,
    priority: 4,
  },
];

// ---------- support topics ----------

export const supportTopics: DemoSupportTopic[] = [
  {
    id: 1,
    section: "relationship",
    order: 1,
    title: { en: "Why small arguments keep repeating", ne: "साना विवादहरू दोहोरिन किन?" },
    body: {
      en: "Most repeated fights are not about the dishes or the phone — they are about feeling unheard. When one partner raises a concern and the other defends, the original worry never gets resolved. Try naming the feeling underneath the complaint ('I felt alone this week') instead of the behaviour ('you never call'). It changes the conversation from blame to teamwork.",
      ne: "धेरैजसो दोहोरिने झगडा भाँडा वा मोबाइलको बारेमा हुँदैन — तिनीहरू नसुनिएको महसुस हुनुका बारेमा हुन्छन्।",
    },
  },
  {
    id: 2,
    section: "relationship",
    order: 2,
    title: { en: "The 20-minute daily check-in", ne: "दैनिक २० मिनेटको कुराकानी" },
    body: {
      en: "Set aside 20 minutes each evening with no phones and no problem-solving. Each person answers three questions: what was hard today, what was good, and what do I need tomorrow. Couples who check in daily report fewer blow-up fights because issues are caught while they are still small.",
      ne: "हरेक साँझ मोबाइल बन्द गरेर २० मिनेट कुरा गर्नुहोस् — आज के कठिन थियो, के राम्रो थियो, र भोलि के चाहिन्छ।",
    },
  },
  {
    id: 3,
    section: "relationship",
    order: 3,
    title: { en: "Repairing after a big fight", ne: "ठूलो झगडापछि सुधार" },
    body: {
      en: "After a heated argument, connection repairs faster than logic. Before re-debating the issue, offer a genuine repair attempt: 'I don't want to fight like that. You matter to me.' Research on couples shows repair attempts — a joke, a touch, an apology — predict relationship success more than the fights themselves.",
      ne: "तीव्र बहसपछि, तर्कभन्दा सम्बन्ध जोड्ने कोशिशले छिटो काम गर्छ।",
    },
  },
  {
    id: 4,
    section: "just_talk",
    order: 1,
    title: { en: "You are allowed to talk without a 'reason'", ne: "कुनै 'कारण' बिना कुरा गर्न पाइन्छ" },
    body: {
      en: "Many people wait until things are 'bad enough' before reaching out. You do not need a crisis to deserve a conversation. Loneliness, a strange week, a thought you can't say to friends — all of it counts. Requesting a talk is a healthy habit, not a last resort.",
      ne: "धेरै मानिसहरू कुरा गर्नु अघि 'काफी नराम्रो भइसकेको' पर्खन्छन्। तपाईंलाई कुरा गर्न कुनै संकट चाहिँदैन।",
    },
  },
  {
    id: 5,
    section: "just_talk",
    order: 2,
    title: { en: "What happens when you request a talk", ne: "कुरा गर्न अनुरोध गर्दा के हुन्छ?" },
    body: {
      en: "When you send a talk request, our team matches you with a trained listener — usually within a day. It is a relaxed conversation, not an interview. You choose how much to share, and you can switch to booking a professional session any time.",
      ne: "तपाईंले कुरा अनुरोध पठाएपछि, हाम्रो टोलीले तपाईंलाई तालिमप्राप्त श्रोतासँग जोड्छ — प्रायः एक दिनभित्र।",
    },
  },
  {
    id: 6,
    section: "self_help",
    order: 1,
    title: { en: "The 5-4-3-2-1 grounding technique", ne: "५-४-३-२-१ ग्राउन्डिङ प्रविधि" },
    body: {
      en: "When anxiety spikes, anchor yourself with your senses: notice 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, 1 you can taste. This pulls attention out of the worry loop and into the present moment. It works best slowly, out loud if you can.",
      ne: "चिन्ता बढ्दा, आफ्ना इन्द्रियहरूको सहारा लिनुहोस्: ५ वटा देख्न सकिने, ४ छुन सकिने, ३ सुन्न सकिने, २ सुङ्घ्न सकिने, १ स्वाद लिन सकिने कुराहरू।",
    },
  },
  {
    id: 7,
    section: "self_help",
    order: 2,
    title: { en: "Sleep and mood are a two-way street", ne: "निद्रा र मनस्थिति एक-अर्कासँग जोडिएका हुन्छन्" },
    body: {
      en: "Poor sleep amplifies low mood, and low mood wrecks sleep. Break the loop with one anchor: a fixed wake-up time, even on weekends. Morning daylight within an hour of waking helps your body clock more than any night-time trick.",
      ne: "कम निद्राले खिन्नता बढाउँछ, र खिन्नताले निद्रा बिगार्छ। एउटा निश्चित बिहान उठ्ने समय तोक्नुहोस्।",
    },
  },
  {
    id: 8,
    section: "self_help",
    order: 3,
    title: { en: "Naming feelings lowers their intensity", ne: "भावनाहरूको नाम राख्दा तिनीहरू कम हुन्छन्" },
    body: {
      en: "'I feel bad' gives your brain very little to work with. Try zooming in: disappointed? embarrassed? resentful? lonely? Studies show that precisely labelling an emotion reduces activity in the brain's threat system. Write the word in your journal and watch it lose some of its weight.",
      ne: "'मलाई ठीक लाग्दैन' भन्दा अझ स्पष्ट भएर भन्नुहोस्: निराश? लज्जित? अपमानित? एक्लो?",
    },
  },
];

// ---------- exercises ----------

export const exercises: DemoExercise[] = [
  {
    id: 1,
    category: "communication",
    duration_minutes: 15,
    order: 1,
    title: { en: "The soft start-up", ne: "कोमल सुरुवात" },
    description: {
      en: "Learn to raise a concern without triggering defensiveness — the single best predictor of how a hard conversation goes.",
      ne: "रक्षात्मक बनाइरहने बिना चिन्ता उठाउन सिक्नुहोस्।",
    },
    steps: {
      en: [
        "Pick a calm moment, not mid-argument.",
        "Start with 'I' — 'I felt worried when the plan changed', not 'You always change plans'.",
        "Describe the situation like a camera would — facts only.",
        "State one positive need: 'I would love a quick message next time'.",
        "Ask for their view, then really listen for one minute without replying.",
      ],
    },
  },
  {
    id: 2,
    category: "communication",
    duration_minutes: 10,
    order: 2,
    title: { en: "Daily appreciation swap", ne: "दैनिक आभार साटासाट" },
    description: {
      en: "One specific appreciation a day rebuilds goodwill faster than any grand gesture.",
      ne: "दिनको एक विशेष आभारले कुनै ठूलो उपहारभन्दा छिटो सम्बन्ध राम्रो बनाउँछ।",
    },
    steps: {
      en: [
        "Each evening, each partner shares one thing the other did today that helped.",
        "Be specific: 'thank you for making tea before my call', not 'thanks for everything'.",
        "Name the effort behind it: 'you noticed I was stressed'.",
        "Receive it simply — 'that means a lot' — no deflecting.",
      ],
    },
  },
  {
    id: 3,
    category: "conflict_resolution",
    duration_minutes: 20,
    order: 3,
    title: { en: "The time-out contract", ne: "समय-अवकाश सम्झौता" },
    description: {
      en: "Agree in advance how you will pause fights before they escalate — so pauses feel safe, not like walking away.",
      ne: "झगडा बढ्नु अघि कसरी रोक्ने भनी पहिले सहमत हुनुहोस्।",
    },
    steps: {
      en: [
        "Pick a signal word for a time-out (e.g. 'pause').",
        "Agree that whoever calls it must also name a return time: 'I need 30 minutes, then I'll come back'.",
        "During the pause: walk, breathe, cool the body — do not rehearse the argument.",
        "Return on time and start with one sentence of ownership ('my tone was harsh').",
        "Revisit the topic at the agreed time, even if briefly.",
      ],
    },
  },
  {
    id: 4,
    category: "trust",
    duration_minutes: 15,
    order: 4,
    title: { en: "Small promises, kept", ne: "साना वाचा, निभाइएका" },
    description: {
      en: "Trust is rebuilt through tiny kept promises, not big speeches.",
      ne: "भरोसा साना निभाइएका वाचाहरूबाट फर्किन्छ, ठूला भाषणबाट होइन।",
    },
    steps: {
      en: [
        "Each morning, make one micro-promise you are certain you can keep ('I'll text by lunch').",
        "Make it visible — write it down where your partner can see.",
        "Keep it, and say clearly that you kept it.",
        "If you must break it, renegotiate immediately instead of going quiet.",
      ],
    },
  },
  {
    id: 5,
    category: "intimacy",
    duration_minutes: 25,
    order: 5,
    title: { en: "Dreams within conflict", ne: "विवादभित्रका सपनाहरू" },
    description: {
      en: "Behind repeating arguments are deeper dreams — about freedom, security, or respect. Find yours.",
      ne: "दोहोरिने झगडाहरू पछाडि गहिरा सपनाहरू हुन्छन् — स्वतन्त्रता, सुरक्षा वा सम्मानका बारेमा।",
    },
    steps: {
      en: [
        "Choose one argument that keeps returning.",
        "Each write, alone: 'what does this topic really mean to me? what would I lose if it never changed?'",
        "Share what you wrote — listener only asks questions, no rebuttals.",
        "Find one shared dream hidden in both answers.",
        "Pick one tiny step toward that dream this week.",
      ],
    },
  },
  {
    id: 6,
    category: "self_care",
    duration_minutes: 10,
    order: 6,
    title: { en: "Box breathing reset", ne: "बक्स श्वास रिसेट" },
    description: {
      en: "A four-count breath pattern that calms the nervous system in about two minutes.",
      ne: "करिब दुई मिनेटमा स्नायु प्रणालीलाई शान्त पार्ने चार-गणना श्वास प्रणाली।",
    },
    steps: {
      en: [
        "Sit upright, feet on the floor, hands loose.",
        "Breathe in through the nose for 4 counts.",
        "Hold for 4.",
        "Exhale through the mouth for 4.",
        "Hold for 4. Repeat the square 8 times.",
      ],
    },
  },
  {
    id: 7,
    category: "self_care",
    duration_minutes: 12,
    order: 7,
    title: { en: "Worry download", ne: "चिन्ता डाउनलोड" },
    description: {
      en: "Empty looping worries onto paper, then sort them into 'mine to act on' and 'not mine'.",
      ne: "घुमिरहेका चिन्ताहरू कागजमा खाली गर्नुहोस्, अनि 'मेरो काम' र 'मेरो होइन' मा छुट्याउनुहोस्।",
    },
    steps: {
      en: [
        "Set a timer for 5 minutes. Write every worry, unfiltered.",
        "Circle the ones where you can take one small action today.",
        "For each circled worry, write that one action.",
        "For the rest, write whose concern it actually is, and close the notebook.",
      ],
    },
  },
  {
    id: 8,
    category: "self_care",
    duration_minutes: 15,
    order: 8,
    title: { en: "Three good things", ne: "तीन राम्रा कुराहरू" },
    description: {
      en: "A classic positive-psychology exercise that measurably lifts mood over two weeks.",
      ne: "दुई हप्तामा मनस्थिति सुधार्ने मापनयोग्य अभ्यास।",
    },
    steps: {
      en: [
        "Before bed, write three things that went okay today — however small.",
        "For each, add why it happened.",
        "Add one sentence on how it made you feel.",
        "Do this for 14 nights; notice the trend in your journal.",
      ],
    },
  },
];

// ---------- onboarding questions (mirrors accounts/onboarding_questions.py) ----------

export const onboardingQuestions: OnboardingQuestion[] = [
  {
    id: "primary_need",
    type: "single_choice",
    question: { en: "What do you need help with right now?", ne: "तपाईंलाई अहिले कस्तो सहयोग चाहिन्छ?" },
    options: [
      { value: "relationship", label: { en: "Relationship support", ne: "सम्बन्ध सम्बन्धी सहयोग" } },
      { value: "just_talk", label: { en: "I just want to talk to someone", ne: "म कसैसँग कुरा गर्न चाहन्छु" } },
      { value: "stress", label: { en: "Stress or anxiety", ne: "तनाव वा चिन्ता" } },
      { value: "low_mood", label: { en: "Feeling low or sad", ne: "मन खिन्न वा दुखी छ" } },
      { value: "crisis", label: { en: "I need urgent help", ne: "मलाई तत्काल सहयोग चाहिन्छ" } },
      { value: "not_sure", label: { en: "I am not sure yet", ne: "मलाई थाहा छैन" } },
    ],
  },
  {
    id: "relationship_status",
    type: "single_choice",
    question: { en: "What is your relationship status?", ne: "तपाईंको सम्बन्धको स्थिति के हो?" },
    options: [
      { value: "single", label: { en: "Single", ne: "अविवाहित" } },
      { value: "in_relationship", label: { en: "In a relationship", ne: "प्रेम सम्बन्धमा" } },
      { value: "married", label: { en: "Married", ne: "विवाहित" } },
      { value: "separated", label: { en: "Separated", ne: "छुट्टिएको" } },
      { value: "divorced", label: { en: "Divorced", ne: "सम्बन्ध विच्छेद" } },
      { value: "complicated", label: { en: "It's complicated", ne: "जटिल छ" } },
    ],
  },
  {
    id: "preferred_professional_gender",
    type: "single_choice",
    question: { en: "Who would you feel more comfortable talking to?", ne: "कसैसँग कुरा गर्दा तपाईंलाई सजिलो हुन्छ?" },
    options: [
      { value: "any", label: { en: "No preference", ne: "कुनै फरक पर्दैन" } },
      { value: "female", label: { en: "A woman", ne: "महिला" } },
      { value: "male", label: { en: "A man", ne: "पुरुष" } },
    ],
  },
  {
    id: "budget",
    type: "single_choice",
    question: { en: "What can you afford for a session?", ne: "एक सत्रको लागि तपाईं कति खर्च गर्न सक्नुहुन्छ?" },
    options: [
      { value: "free", label: { en: "Only free options", ne: "निःशुल्क मात्र" } },
      { value: "low_cost", label: { en: "Low-cost options", ne: "कम खर्च" } },
      { value: "any", label: { en: "Whatever is needed", ne: "जुनसुकै" } },
    ],
  },
];

export const RECOMMENDATIONS: Record<string, string[]> = {
  relationship: ["support-topics:relationship", "exercises", "professionals:directory"],
  just_talk: ["talk-requests:create", "support-topics:just_talk", "professionals:directory"],
  stress: ["support-topics:self_help", "exercises", "professionals:directory"],
  low_mood: ["support-topics:self_help", "journal", "professionals:directory"],
  crisis: ["crisis:resources", "professionals:directory"],
  not_sure: ["support-topics:all", "professionals:directory"],
};

// ---------- mutable stores ----------

export interface DemoUser {
  user: User;
  password: string;
  professionalApplication: { verification_status: "pending" | "verified" | "rejected" } | null;
  onboarding: OnboardingResponse | null;
  journal: JournalEntry[];
  bookings: Booking[];
  payments: { id: string; booking: string; provider: string; amount: string; status: string; created_at: string }[];
  completions: ExerciseCompletion[];
  talkRequests: TalkRequest[];
}

const iso = (d: Date) => d.toISOString();

function makeUser(email: string, role: User["role"], isOnboarded: boolean): User {
  return {
    id: crypto.randomUUID(),
    email,
    phone: "",
    role,
    preferred_language: "en",
    is_onboarded: isOnboarded,
    date_joined: iso(new Date()),
  };
}

function daysFromNow(days: number, hour: number, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return iso(d);
}

const hoursLater = (startISO: string, h: number) =>
  iso(new Date(new Date(startISO).getTime() + h * 3600000));

const jid = () => `j-${crypto.randomUUID().slice(0, 8)}`;
const bid = () => crypto.randomUUID();

// demo account
const demoUser: DemoUser = {
  user: makeUser("aasha@example.com", "user", true),
  password: "Sahara@123",
  professionalApplication: null,
  onboarding: {
    primary_need: "stress",
    relationship_status: "in_relationship",
    concerns: [],
    preferred_professional_gender: "any",
    budget: "any",
    recommended_sections: RECOMMENDATIONS["stress"],
  },
  journal: [
    {
      id: jid(),
      title: "A lighter week",
      content:
        "The presentation went better than I feared. I noticed my chest loosening when Aayush said 'we'll figure it out' — maybe I don't have to hold everything alone. Sleeping slightly earlier is helping.",
      mood: "good",
      created_at: iso(new Date(Date.now() - 2 * 86400000)),
      updated_at: iso(new Date(Date.now() - 2 * 86400000)),
    },
    {
      id: jid(),
      title: "",
      content:
        "Rough evening. Work messages at 11pm set off the old spiral — everything feels urgent. I did the box breathing exercise twice and it took the edge off. Tomorrow: keep phone out of the bedroom.",
      mood: "low",
      created_at: iso(new Date(Date.now() - 6 * 86400000)),
      updated_at: iso(new Date(Date.now() - 6 * 86400000)),
    },
    {
      id: jid(),
      title: "First session notes",
      content:
        "Tried the free intro with Sita Karki. Talking to someone who asked 'what does rest look like for you?' — I had no answer, and that's exactly why I need this.",
      mood: "okay",
      created_at: iso(new Date(Date.now() - 9 * 86400000)),
      updated_at: iso(new Date(Date.now() - 9 * 86400000)),
    },
  ],
  bookings: [
    {
      id: bid(),
      professional: { id: 3, display_name: "Sita Karki", session_rate: "1200" },
      start: daysFromNow(2, 7, 30),
      end: hoursLater(daysFromNow(2, 7, 30), 1),
      session_type: "video",
      status: "confirmed",
      amount: "1200",
      notes: "Exam-season stress, sleep routine.",
      created_at: iso(new Date(Date.now() - 86400000)),
    },
    {
      id: bid(),
      professional: { id: 1, display_name: "Dr. Anjali Sharma", session_rate: "2500" },
      start: daysFromNow(-7, 10, 0),
      end: hoursLater(daysFromNow(-7, 10, 0), 1),
      session_type: "video",
      status: "completed",
      amount: "2500",
      notes: "Free intro session.",
      created_at: iso(new Date(Date.now() - 10 * 86400000)),
    },
    {
      id: bid(),
      professional: { id: 5, display_name: "Maya Tamang", session_rate: "800" },
      start: daysFromNow(-14, 18, 0),
      end: hoursLater(daysFromNow(-14, 18, 0), 1),
      session_type: "chat",
      status: "cancelled",
      amount: "800",
      notes: "",
      created_at: iso(new Date(Date.now() - 16 * 86400000)),
    },
  ],
  payments: [],
  completions: [
    {
      id: 1,
      exercise: 6,
      notes: "Used it during a tense meeting — actually helped.",
      created_at: iso(new Date(Date.now() - 3 * 86400000)),
    },
  ],
  talkRequests: [],
};

export const demoUsers = new Map<string, DemoUser>([[demoUser.user.email, demoUser]]);

export function getDemoUser(email: string): DemoUser | undefined {
  return demoUsers.get(email.toLowerCase());
}

export function createDemoUser(
  email: string,
  password: string,
  phone: string,
  language: "en" | "ne",
): DemoUser {
  const u: DemoUser = {
    user: makeUser(email, "user", false),
    password,
    professionalApplication: null,
    onboarding: null,
    journal: [],
    bookings: [],
    payments: [],
    completions: [],
    talkRequests: [],
  };
  u.user.phone = phone;
  u.user.preferred_language = language;
  demoUsers.set(email.toLowerCase(), u);
  return u;
}

export { demoUser, jid, bid, hoursLater, iso };
