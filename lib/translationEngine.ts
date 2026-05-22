export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'mr-IN';

export const LANGUAGE_CONFIG: Record<SupportedLanguage, { label: string; nativeLabel: string; speechLang: string }> = {
  'en-IN': { label: 'English', nativeLabel: 'English', speechLang: 'en-IN' },
  'hi-IN': { label: 'Hindi', nativeLabel: 'हिंदी', speechLang: 'hi-IN' },
  'mr-IN': { label: 'Marathi', nativeLabel: 'मराठी', speechLang: 'mr-IN' }
};

const MOCK_DICTIONARY: Record<string, string> = {
  // Marathi
  'माझा भाऊ पुरात अडकला आहे, पाणी छातीपर्यंत वाढत आहे. लवकर या.': 'My brother is trapped in the flood, water is rising up to the chest. Come fast.',
  'आग लागली आहे, धूर खूप आहे, मदत पाठवा': 'Fire has broken out, there is too much smoke, send help',
  'रस्ता खचला आहे आणि दरड कोसळण्याची भीती आहे.': 'The road has collapsed and there is a fear of landslide.',
  
  // Hindi
  'मेरा भाई बाढ़ में फंसा है, पानी छाती तक बढ़ रहा है। जल्दी आओ।': 'My brother is trapped in the flood, water is rising up to the chest. Come fast.',
  'आग लगी है, बहुत धुआं है, मदद भेजो': 'Fire has broken out, there is too much smoke, send help',
  'सड़क टूट गई है और भूस्खलन का खतरा है।': 'The road is broken and there is a high threat of landslide.'
};

export function mockTranslateToEnglish(text: string, fromLang: SupportedLanguage): string {
  if (fromLang === 'en-IN') return text;

  const trimmedText = text.trim();
  
  // Exact match from lookup
  if (MOCK_DICTIONARY[trimmedText]) {
    return MOCK_DICTIONARY[trimmedText];
  }

  // Fallback pattern matching
  if (fromLang === 'mr-IN') {
    if (trimmedText.includes('भाऊ') || trimmedText.includes('पुरात') || trimmedText.includes('पाणी')) {
      return 'My brother is trapped in the flood, water is rising. Need immediate rescue.';
    }
    if (trimmedText.includes('आग') || trimmedText.includes('धूर') || trimmedText.includes('मदत')) {
      return 'Severe fire reported with thick toxic smoke, requesting immediate squad.';
    }
    return `[Marathi Translation]: ${text}`;
  }

  if (fromLang === 'hi-IN') {
    if (trimmedText.includes('बाढ़') || trimmedText.includes('फंसा') || trimmedText.includes('पानी')) {
      return 'My brother is trapped in the flood, water is rising. Need immediate rescue.';
    }
    if (trimmedText.includes('आग') || trimmedText.includes('धुआं') || trimmedText.includes('मदद')) {
      return 'Severe fire reported with thick toxic smoke, requesting immediate squad.';
    }
    return `[Hindi Translation]: ${text}`;
  }

  return `[Translated from ${LANGUAGE_CONFIG[fromLang as SupportedLanguage].label}]: ${text}`;
}

export function getLanguageLabel(lang: SupportedLanguage): string {
  return LANGUAGE_CONFIG[lang]?.label || 'English';
}

export function getLanguageFlag(lang: SupportedLanguage): string {
  switch (lang) {
    case 'en-IN': return '🇬🇧';
    case 'hi-IN': return '🇮🇳';
    case 'mr-IN': return '🇮🇳';
    default: return '🌐';
  }
}
