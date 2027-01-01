export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const;

export const AGE_RANGES = [
  { value: 'under_18', label: 'Under 18', min: 10, max: 17 },
  { value: '18_25', label: '18 – 25 years', min: 18, max: 25 },
  { value: '26_35', label: '26 – 35 years', min: 26, max: 35 },
  { value: '36_45', label: '36 – 45 years', min: 36, max: 45 },
  { value: '46_59', label: '46 – 59 years', min: 46, max: 59 },
  { value: '60_plus', label: '60 years and above', min: 60, max: 90 },
] as const;

export const OCCUPATIONS = [
  { value: 'student', label: 'Student' },
  { value: 'farmer', label: 'Farmer / Agricultural worker' },
  { value: 'entrepreneur', label: 'Entrepreneur / MSME owner' },
  { value: 'job_seeker', label: 'Job seeker / Youth trainee' },
  { value: 'salaried', label: 'Salaried / Informal worker' },
  { value: 'homemaker', label: 'Homemaker / Caregiver' },
  { value: 'senior', label: 'Retired / Senior citizen' },
] as const;

export const EDUCATION_LEVELS = [
  { value: 'below_10th', label: 'School (below Class 10)' },
  { value: 'class_10', label: 'Class 10 / Secondary' },
  { value: 'class_12', label: 'Class 12 / Higher Secondary' },
  { value: 'diploma', label: 'ITI / Diploma' },
  { value: 'undergraduate', label: 'Undergraduate degree' },
  { value: 'postgraduate', label: 'Postgraduate / Research' },
] as const;

export const INCOME_RANGES = [
  { value: 'below_1l', label: 'Up to ₹1,00,000', maxInr: 100000 },
  { value: '1l_2_5l', label: '₹1,00,000 – ₹2,50,000', maxInr: 250000 },
  { value: '2_5l_5l', label: '₹2,50,000 – ₹5,00,000', maxInr: 500000 },
  { value: '5l_8l', label: '₹5,00,000 – ₹8,00,000', maxInr: 800000 },
  { value: 'above_8l', label: 'Above ₹8,00,000', maxInr: 1500000 },
] as const;

export const SPECIAL_CONDITIONS = [
  { value: 'girl_child', label: 'Household with a girl child' },
  { value: 'small_marginal_farmer', label: 'Cultivable landholding family' },
  { value: 'rural_household', label: 'Rural residence' },
  { value: 'bpl_card', label: 'Priority / BPL / Antyodaya ration card' },
  { value: 'startup_founder', label: 'Building a new business or startup' },
  { value: 'sc_st_obc', label: 'SC / ST / OBC / Minority community' },
  { value: 'first_time_homebuyer', label: 'No pucca house in family name' },
  { value: 'self_help_group', label: 'Part of a Self-Help Group (SHG)' },
] as const;

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { code: 'mr', label: 'Marathi', native: 'मराठी' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা' },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]['code'];

export const SUGGESTED_SEARCHES = [
  'Scholarships and education',
  'Financial assistance',
  'Women empowerment',
  'Employment opportunities',
  'Entrepreneurship support',
  'Agricultural assistance',
];

export const HERO_VISUAL_PATH = '/src/assets/images/nivora_hero_portal_1798634966989.jpg';
export const ABOUT_VISUAL_PATH = '/src/assets/images/nivora_about_horizon_1798634966721.jpg';
export const AUTH_VISUAL_PATH = '/src/assets/images/nivora_portal_atelier_1798827029736.jpg';
