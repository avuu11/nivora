import type { LanguageCode } from './constants.ts';

export interface UiStrings {
  nav: {
    discover: string;
    opportunities: string;
    eligibility: string;
    nova: string;
    about: string;
    getStarted: string;
    signIn: string;
    dashboard: string;
    admin: string;
  };
  hero: {
    heading: string;
    subheading: string;
    ctaDiscover: string;
    ctaMatch: string;
    searchHeading: string;
    searchPlaceholder: string;
    searchButton: string;
  };
  trust: {
    heading: string;
    note: string;
    schemes: string;
    states: string;
    departments: string;
    sources: string;
  };
  discover: {
    title: string;
    subtitle: string;
    allCategories: string;
    allLevels: string;
    central: string;
    state: string;
    resetFilters: string;
    noResults: string;
  };
  match: {
    title: string;
    tagline: string;
    resultsHeading: string;
    disclaimer: string;
    potential: string;
    needsInfo: string;
    unlikely: string;
  };
  nova: {
    greeting: string;
    placeholder: string;
    disclaimer: string;
  };
  dashboard: {
    greeting: string;
    recommendations: string;
    saved: string;
  };
  about: {
    heading: string;
    missionLabel: string;
    mission: string;
    disclaimer: string;
  };
  translationNotice: string;
}

const EN: UiStrings = {
  nav: {
    discover: 'Discover',
    opportunities: 'Opportunities',
    eligibility: 'Eligibility',
    nova: 'NOVA AI',
    about: 'About',
    getStarted: 'Get Started',
    signIn: 'Sign In',
    dashboard: 'My Space',
    admin: 'Studio',
  },
  hero: {
    heading: 'A world of possibilities, waiting to be discovered.',
    subheading:
      'Find government opportunities that align with your journey. Understand your eligibility, explore benefits and take your next step with NIVORA.',
    ctaDiscover: 'Discover Opportunities',
    ctaMatch: 'Find My Eligibility',
    searchHeading: 'What are you looking for today?',
    searchPlaceholder: 'Search opportunities, scholarships, benefits or schemes...',
    searchButton: 'Search',
  },
  trust: {
    heading: 'Information that brings opportunities closer.',
    note: 'Sample verified directory statistics reflecting the records currently indexed in this preview.',
    schemes: 'Indexed schemes (sample)',
    states: 'States and UTs covered',
    departments: 'Departments indexed',
    sources: 'Official .gov.in / .nic.in portals',
  },
  discover: {
    title: 'Explore a universe of opportunities.',
    subtitle:
      'Browse Central and State Government initiatives arranged by life stage, livelihood, and community need.',
    allCategories: 'All categories',
    allLevels: 'All levels',
    central: 'Central',
    state: 'State',
    resetFilters: 'Reset filters',
    noResults: 'No schemes match these exact filters yet.',
  },
  match: {
    title: 'The NIVORA Match',
    tagline: 'Less searching. More relevant opportunities.',
    resultsHeading: 'Here are opportunities worth exploring.',
    disclaimer:
      'Preliminary result only. Final eligibility and approval are determined solely by the respective government authority.',
    potential: 'Potential matches',
    needsInfo: 'More information needed',
    unlikely: 'Conditions that may not match',
  },
  nova: {
    greeting:
      "Hello, I'm NOVA. Let's find opportunities that could make a difference in your journey.",
    placeholder: 'Ask about scholarships, state schemes, documents, or eligibility...',
    disclaimer:
      'NOVA grounds answers in NIVORA’s indexed scheme records. Always verify circulars on official government portals before applying.',
  },
  dashboard: {
    greeting: 'Your next chapter starts with possibilities.',
    recommendations: 'Opportunities selected for your journey.',
    saved: 'Saved opportunities',
  },
  about: {
    heading: 'Opportunity should never be hidden behind complexity.',
    missionLabel: 'Our mission',
    mission:
      'To make government opportunities easier to discover, understand and access through intelligent technology.',
    disclaimer:
      'NIVORA is an independent informational platform and is not an official government website.',
  },
  translationNotice: 'All core copy shown in English.',
};

const TRANSLATIONS: Record<LanguageCode, Partial<UiStrings> & { translationNotice: string }> = {
  en: EN,
  hi: {
    nav: {
      discover: 'खोजें',
      opportunities: 'अवसर',
      eligibility: 'पात्रता',
      nova: 'NOVA AI',
      about: 'परिचय',
      getStarted: 'शुरू करें',
      signIn: 'साइन इन',
      dashboard: 'मेरा स्पेस',
      admin: 'स्टूडियो',
    },
    hero: {
      heading: 'संभावनाओं की एक दुनिया, खोजे जाने की प्रतीक्षा में।',
      subheading:
        'अपनी यात्रा के अनुरूप सरकारी अवसर खोजें। अपनी पात्रता समझें, लाभ जानें और NIVORA के साथ अगला कदम बढ़ाएँ।',
      ctaDiscover: 'अवसर खोजें',
      ctaMatch: 'मेरी पात्रता जाँचें',
      searchHeading: 'आज आप क्या खोज रहे हैं?',
      searchPlaceholder: 'योजनाएँ, छात्रवृत्ति, लाभ या अवसर खोजें...',
      searchButton: 'खोजें',
    },
    discover: {
      ...EN.discover,
      title: 'अवसरों के ब्रह्मांड का अन्वेषण करें।',
    },
    match: {
      ...EN.match,
      title: 'द NIVORA मैच',
      tagline: 'कम खोज। अधिक प्रासंगिक अवसर।',
      resultsHeading: 'यहाँ वे अवसर हैं जिन्हें आप देख सकते हैं।',
      potential: 'संभावित मिलान',
      needsInfo: 'अधिक जानकारी आवश्यक',
      unlikely: 'जो शर्तें मेल नहीं खा सकतीं',
    },
    nova: {
      ...EN.nova,
      greeting:
        'नमस्ते, मैं NOVA हूँ। आइए ऐसे अवसर खोजें जो आपकी यात्रा में बदलाव ला सकें।',
      placeholder: 'छात्रवृत्ति, राज्य योजनाओं या दस्तावेज़ों के बारे में पूछें...',
    },
    dashboard: {
      greeting: 'आपका अगला अध्याय संभावनाओं से शुरू होता है।',
      recommendations: 'आपकी यात्रा के लिए चुने गए अवसर।',
      saved: 'सहेजे गए अवसर',
    },
    about: {
      ...EN.about,
      heading: 'अवसर कभी भी जटिलता के पीछे छिपे नहीं होने चाहिए।',
    },
    translationNotice:
      'मुख्य इंटरफ़ेस और NOVA उत्तर हिन्दी में उपलब्ध हैं; कुछ विस्तृत योजना रिकॉर्ड अंग्रेज़ी में दिखाए गए हैं।',
  },
  kn: {
    nav: {
      discover: 'ಅನ್ವೇಷಿಸಿ',
      opportunities: 'ಅವಕಾಶಗಳು',
      eligibility: 'ಅರ್ಹತೆ',
      nova: 'NOVA AI',
      about: 'ನಮ್ಮ ಬಗ್ಗೆ',
      getStarted: 'ಪ್ರಾರಂಭಿಸಿ',
      signIn: 'ಸೈನ್ ಇನ್',
      dashboard: 'ನನ್ನ ಸ್ಪೇಸ್',
      admin: 'ಸ್ಟುಡಿಯೋ',
    },
    hero: {
      heading: 'ಅನ್ವೇಷಣೆಗಾಗಿ ಕಾಯುತ್ತಿರುವ ಸಾಧ್ಯತೆಗಳ ಜಗತ್ತು.',
      subheading:
        'ನಿಮ್ಮ ಪಯಣಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಕಂಡುಕೊಳ್ಳಿ. ಅರ್ಹತೆಯನ್ನು ತಿಳಿದುಕೊಳ್ಳಿ ಮತ್ತು NIVORA ಜೊತೆ ಮುಂದಿನ ಹೆಜ್ಜೆ ಇಡಿ.',
      ctaDiscover: 'ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಿ',
      ctaMatch: 'ನನ್ನ ಅರ್ಹತೆ ತಿಳಿಯಿರಿ',
      searchHeading: 'ಇಂದು ನೀವು ಏನನ್ನು ಹುಡುಕುತ್ತಿದ್ದೀರಿ?',
      searchPlaceholder: 'ಯೋಜನೆಗಳು, ವಿದ್ಯಾರ್ಥಿವೇತನ ಅಥವಾ ಸೌಲಭ್ಯಗಳನ್ನು ಹುಡುಕಿ...',
      searchButton: 'ಹುಡುಕಿ',
    },
    nova: {
      ...EN.nova,
      greeting: 'ನಮಸ್ಕಾರ, ನಾನು NOVA. ನಿಮ್ಮ ಪಯಣಕ್ಕೆ ಸಹಾಯವಾಗುವ ಸರ್ಕಾರಿ ಅವಕಾಶಗಳನ್ನು ಹುಡುಕೋಣ.',
      placeholder: 'ವಿದ್ಯಾರ್ಥಿವೇತನ, ರಾಜ್ಯ ಯೋಜನೆ ಅಥವಾ ದಾಖಲೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ...',
    },
    dashboard: {
      greeting: 'ನಿಮ್ಮ ಮುಂದಿನ ಅಧ್ಯಾಯ ಸಾಧ್ಯತೆಗಳೊಂದಿಗೆ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.',
      recommendations: 'ನಿಮ್ಮ ಪಯಣಕ್ಕಾಗಿ ಆಯ್ಕೆ ಮಾಡಲಾದ ಅವಕಾಶಗಳು.',
      saved: 'ಉಳಿಸಿದ ಅವಕಾಶಗಳು',
    },
    translationNotice:
      'ಪ್ರಮುಖ ಇಂಟರ್‌ಫೇಸ್ ಮತ್ತು NOVA ಉತ್ತರಗಳು ಕನ್ನಡದಲ್ಲಿವೆ; ಕೆಲವು ವಿವರವಾದ ಯೋಜನೆ ದಾಖಲೆಗಳು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿವೆ.',
  },
  ta: {
    nav: {
      discover: 'கண்டறியவும்',
      opportunities: 'வாய்ப்புகள்',
      eligibility: 'தகுதி',
      nova: 'NOVA AI',
      about: 'பற்றி',
      getStarted: 'தொடங்குங்கள்',
      signIn: 'உள்நுழைய',
      dashboard: 'எனது இடம்',
      admin: 'ஸ்டுடியோ',
    },
    hero: {
      heading: 'கண்டறியக் காத்திருக்கும் சாத்தியங்களின் உலகம்.',
      subheading:
        'உங்கள் பயணத்திற்குப் பொருந்தும் அரசுத் திட்டங்களைக் கண்டறியுங்கள். தகுதியை அறிந்து NIVORA உடன் அடுத்த அடியை எடுங்கள்.',
      ctaDiscover: 'வாய்ப்புகளைக் கண்டறியவும்',
      ctaMatch: 'என் தகுதியைக் காண்க',
      searchHeading: 'இன்று நீங்கள் எதைத் தேடுகிறீர்கள்?',
      searchPlaceholder: 'திட்டங்கள், கல்வி உதவித்தொகை, சலுகைகளைத் தேடுங்கள்...',
      searchButton: 'தேடு',
    },
    nova: {
      ...EN.nova,
      greeting: 'வணக்கம், நான் NOVA. உங்கள் பயணத்திற்குப் பயனுள்ள வாய்ப்புகளைக் கண்டறிய உதவுகிறேன்.',
      placeholder: 'கல்வி உதவித்தொகை, மாநிலத் திட்டங்கள் அல்லது ஆவணங்கள் பற்றி கேளுங்கள்...',
    },
    translationNotice:
      'முக்கிய இடைமுகம் மற்றும் NOVA பதில்கள் தமிழில் உள்ளன; சில விரிவான திட்டத் தகவல்கள் ஆங்கிலத்தில் காட்டப்படுகின்றன.',
  },
  te: {
    nav: {
      discover: 'అన్వేషించండి',
      opportunities: 'అవకాశాలు',
      eligibility: 'అర్హత',
      nova: 'NOVA AI',
      about: 'గురించి',
      getStarted: 'ప్రారంభించండి',
      signIn: 'సైన్ ఇన్',
      dashboard: 'నా స్పేస్',
      admin: 'స్టూడియో',
    },
    hero: {
      heading: 'కనుగొనబడటానికి వేచి ఉన్న అవకాశాల ప్రపంచం.',
      subheading:
        'మీ ప్రయాణానికి సరిపోయే ప్రభుత్వ పథకాలను కనుగొనండి. అర్హతను తెలుసుకుని NIVORA తో తదుపరి అడుగు వేయండి.',
      ctaDiscover: 'అవకాశాలు చూడండి',
      ctaMatch: 'నా అర్హత తెలుసుకోండి',
      searchHeading: 'ఈ రోజు మీరు ఏమి వెతుకుతున్నారు?',
      searchPlaceholder: 'పథకాలు, స్కాలర్‌షిప్‌లు లేదా ప్రయోజనాల కోసం వెతకండి...',
      searchButton: 'వెతకండి',
    },
    nova: {
      ...EN.nova,
      greeting: 'నమస్కారం, నేను NOVA. మీ ప్రయాణానికి ఉపయోగపడే అవకాశాలను కలిసి కనుగొందాం.',
      placeholder: 'స్కాలర్‌షిప్‌లు, రాష్ట్ర పథకాలు లేదా పత్రాల గురించి అడగండి...',
    },
    translationNotice:
      'ప్రధాన ఇంటర్‌ఫేస్ మరియు NOVA సమాధానాలు తెలుగులో ఉన్నాయి; కొన్ని వివరణాత్మక పథకాల రికార్డులు ఇంగ్లీష్‌లో ఉన్నాయి.',
  },
  ml: {
    nav: {
      discover: 'കണ്ടെത്തുക',
      opportunities: 'അവസരങ്ങൾ',
      eligibility: 'യോഗ്യത',
      nova: 'NOVA AI',
      about: 'വിവരം',
      getStarted: 'ആരംഭിക്കുക',
      signIn: 'സൈൻ ഇൻ',
      dashboard: 'എന്റെ ഇടം',
      admin: 'സ്റ്റുഡിയോ',
    },
    hero: {
      heading: 'കണ്ടെത്താൻ കാത്തിരിക്കുന്ന സാധ്യതകളുടെ ലോകം.',
      subheading:
        'നിങ്ങളുടെ യാത്രയ്ക്ക് യോജിച്ച സർക്കാർ പദ്ധതികൾ കണ്ടെത്തൂ. യോഗ്യത മനസ്സിലാക്കി NIVORA-യ്‌ക്കൊപ്പം മുന്നേറൂ.',
      ctaDiscover: 'അവസരങ്ങൾ കാണുക',
      ctaMatch: 'യോഗ്യത പരിശോധിക്കുക',
      searchHeading: 'ഇന്ന് നിങ്ങൾ എന്താണ് തിരയുന്നത്?',
      searchPlaceholder: 'പദ്ധതികൾ, സ്കോളർഷിപ്പുകൾ, ആനുകൂല്യങ്ങൾ തിരയുക...',
      searchButton: 'തിരയുക',
    },
    nova: {
      ...EN.nova,
      greeting: 'നമസ്കാരം, ഞാൻ NOVA ആണ്. നിങ്ങളുടെ യാത്രയ്ക്ക് അനുയോജ്യമായ അവസരങ്ങൾ കണ്ടെത്താം.',
      placeholder: 'സ്കോളർഷിപ്പുകൾ, സംസ്ഥാന പദ്ധതികൾ, രേഖകൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കുക...',
    },
    translationNotice:
      'പ്രധാന ഇന്റർഫേസും NOVA മറുപടികളും മലയാളത്തിലാണ്; ചില വിശദമായ പദ്ധതി വിവരങ്ങൾ ഇംഗ്ലീഷിലാണ്.',
  },
  mr: {
    nav: {
      discover: 'शोधा',
      opportunities: 'संधी',
      eligibility: 'पात्रता',
      nova: 'NOVA AI',
      about: 'आमच्याविषयी',
      getStarted: 'सुरुवात करा',
      signIn: 'साइन इन',
      dashboard: 'माझे स्पेस',
      admin: 'स्टुडिओ',
    },
    hero: {
      heading: 'शोधले जाण्याची वाट पाहणारे शक्यतांचे जग.',
      subheading:
        'तुमच्या प्रवासाला अनुकूल सरकारी संधी शोधा. पात्रता समजून घ्या आणि NIVORA सोबत पुढचे पाऊल टाका.',
      ctaDiscover: 'संधी शोधा',
      ctaMatch: 'माझी पात्रता तपासा',
      searchHeading: 'आज तुम्ही काय शोधत आहात?',
      searchPlaceholder: 'योजना, शिष्यवृत्ती, लाभ किंवा संधी शोधा...',
      searchButton: 'शोधा',
    },
    nova: {
      ...EN.nova,
      greeting: 'नमस्कार, मी NOVA आहे. तुमच्या प्रवासासाठी उपयुक्त सरकारी संधी शोधूया.',
      placeholder: 'शिष्यवृत्ती, राज्य योजना किंवा कागदपत्रांबद्दल विचारा...',
    },
    translationNotice:
      'मुख्य इंटरफेस व NOVA उत्तरे मराठीत आहेत; काही सविस्तर योजना नोंदी इंग्रजीत दाखवल्या आहेत.',
  },
  bn: {
    nav: {
      discover: 'খুঁজুন',
      opportunities: 'সুযোগ',
      eligibility: 'যোগ্যতা',
      nova: 'NOVA AI',
      about: 'পরিচিতি',
      getStarted: 'শুরু করুন',
      signIn: 'সাইন ইন',
      dashboard: 'আমার স্পেস',
      admin: 'স্টুডিও',
    },
    hero: {
      heading: 'আবিষ্কৃত হওয়ার অপেক্ষায় সম্ভাবনার এক জগৎ।',
      subheading:
        'আপনার যাত্রার সাথে মানানসই সরকারি সুযোগ খুঁজুন। যোগ্যতা বুঝুন এবং NIVORA-র সাথে পরবর্তী পদক্ষেপ নিন।',
      ctaDiscover: 'সুযোগ খুঁজুন',
      ctaMatch: 'আমার যোগ্যতা দেখুন',
      searchHeading: 'আজ আপনি কী খুঁজছেন?',
      searchPlaceholder: 'প্রকল্প, বৃত্তি, সুবিধা বা সুযোগ খুঁজুন...',
      searchButton: 'খুঁজুন',
    },
    nova: {
      ...EN.nova,
      greeting: 'নমস্কার, আমি NOVA। চলুন এমন সুযোগ খুঁজে বের করি যা আপনার যাত্রায় সহায়ক হবে।',
      placeholder: 'বৃত্তি, রাজ্য প্রকল্প বা নথিপত্র সম্পর্কে জিজ্ঞাসা করুন...',
    },
    translationNotice:
      'মূল ইন্টারফেস এবং NOVA উত্তর বাংলায় উপলব্ধ; কিছু বিস্তারিত প্রকল্প তথ্য ইংরেজিতে দেখানো হয়েছে।',
  },
};

export function getUiStrings(lang: LanguageCode): UiStrings {
  const override = TRANSLATIONS[lang];
  if (!override || lang === 'en') return EN;
  return {
    nav: { ...EN.nav, ...(override.nav ?? {}) },
    hero: { ...EN.hero, ...(override.hero ?? {}) },
    trust: { ...EN.trust, ...(override.trust ?? {}) },
    discover: { ...EN.discover, ...(override.discover ?? {}) },
    match: { ...EN.match, ...(override.match ?? {}) },
    nova: { ...EN.nova, ...(override.nova ?? {}) },
    dashboard: { ...EN.dashboard, ...(override.dashboard ?? {}) },
    about: { ...EN.about, ...(override.about ?? {}) },
    translationNotice: override.translationNotice,
  };
}
