import type { EligibilityRules, SchemeDates, SchemeDocument, SchemeTranslation } from '../db/schema.ts';

export interface SeedCategory {
  slug: string;
  name: string;
  description: string;
  imagePath: string | null;
  sortOrder: number;
}

export interface SeedScheme {
  slug: string;
  name: string;
  departmentName: string;
  categorySlug: string;
  governmentLevel: 'Central' | 'State';
  statesCovered: string[];
  summary: string;
  overview: string;
  benefits: string[];
  eligibilitySummary: string;
  eligibilityRules: EligibilityRules;
  documents: SchemeDocument[];
  applicationSteps: string[];
  importantDates: SchemeDates;
  officialUrl: string;
  sourceName: string;
  verificationDate: string;
  translations?: Record<string, SchemeTranslation>;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    slug: 'education',
    name: 'Education and Scholarships',
    description: 'National and state scholarships, fellowships, and merit-cum-means student grants.',
    imagePath: '/src/assets/images/nivora_cat_education_1798634967479.jpg',
    sortOrder: 1,
  },
  {
    slug: 'women-child',
    name: 'Women and Child Welfare',
    description: 'Savings, nutrition, maternity care, and safety support for women and girl children.',
    imagePath: '/src/assets/images/nivora_cat_women_1798634967233.jpg',
    sortOrder: 2,
  },
  {
    slug: 'employment',
    name: 'Employment and Careers',
    description: 'Skill development, apprenticeship pathways, and public employment exchanges.',
    imagePath: null,
    sortOrder: 3,
  },
  {
    slug: 'agriculture',
    name: 'Agriculture and Farmers',
    description: 'Direct income support, crop risk coverage, and soil and irrigation assistance.',
    imagePath: '/src/assets/images/nivora_cat_agriculture_1798634966765.jpg',
    sortOrder: 4,
  },
  {
    slug: 'business',
    name: 'Business and Entrepreneurship',
    description: 'Collateral-free micro-credit, startup mentoring, and enterprise capital access.',
    imagePath: '/src/assets/images/nivora_cat_enterprise_1798634968432.jpg',
    sortOrder: 5,
  },
  {
    slug: 'housing',
    name: 'Housing',
    description: 'Affordable housing subsidies and urban or rural home construction grants.',
    imagePath: null,
    sortOrder: 6,
  },
  {
    slug: 'healthcare',
    name: 'Healthcare',
    description: 'Cashless secondary and tertiary hospitalisation cover and maternal health access.',
    imagePath: null,
    sortOrder: 7,
  },
  {
    slug: 'social-security',
    name: 'Social Security',
    description: 'Pension plans, senior citizen protection, and unorganised worker welfare.',
    imagePath: null,
    sortOrder: 8,
  },
];

export const SEED_SCHEMES: SeedScheme[] = [
  {
    slug: 'national-scholarship-portal-central-sector',
    name: 'PM-USP Central Sector Scholarship Scheme',
    departmentName: 'Department of Higher Education, Ministry of Education',
    categorySlug: 'education',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Merit-based financial support for college and university students from lower-income families pursuing higher education.',
    overview:
      'Administered through the National Scholarship Portal (NSP), this scheme supports students who ranked above the 80th percentile in their Class 12 board examinations and are enrolled in recognised regular degree programmes.',
    benefits: [
      'Annual financial assistance for graduation and postgraduate years as notified by the Ministry of Education.',
      'Direct Benefit Transfer (DBT) directly into the student’s Aadhaar-seeded bank account.',
      'Renewable each academic year subject to satisfactory attendance and examination progress.',
    ],
    eligibilitySummary:
      'Indian nationals enrolled in regular undergraduate or postgraduate programmes who scored above the 80th percentile in Class 12 with family income within the notified ceiling.',
    eligibilityRules: {
      minAge: 16,
      maxAge: 28,
      states: ['ALL'],
      occupations: ['student'],
      educationLevels: ['class_12', 'undergraduate', 'postgraduate'],
      maxIncomeInr: 450000,
      genderRequirement: 'ALL',
      notes: 'Family income ceiling and academic percentile must be confirmed on scholarships.gov.in for the active academic year.',
    },
    documents: [
      {
        name: 'Aadhaar-seeded Bank Account Details',
        required: true,
        purpose: 'Enables Direct Benefit Transfer of scholarship funds.',
        whereToObtain: 'Your bank branch or net-banking portal (verify DBT seeding).',
        guidanceUrl: 'https://scholarships.gov.in/',
      },
      {
        name: 'Class 12 Board Marksheet',
        required: true,
        purpose: 'Confirms qualifying percentile and board stream.',
        whereToObtain: 'Issued by your school board or DigiLocker.',
        guidanceUrl: 'https://www.digilocker.gov.in/',
      },
      {
        name: 'Annual Family Income Certificate',
        required: true,
        purpose: 'Verifies household income falls within the scheme ceiling.',
        whereToObtain: 'Local Tehsildar / Revenue Office or State e-District portal.',
      },
      {
        name: 'Bonafide Student Certificate',
        required: true,
        purpose: 'Confirms current regular enrolment in a recognised institution.',
        whereToObtain: 'College or University Registrar office.',
      },
    ],
    applicationSteps: [
      'Complete One Time Registration (OTR) on the National Scholarship Portal.',
      'Select PM-USP Central Sector Scheme and enter academic and family income details.',
      'Upload required certificates and submit for Institute Nodal Officer verification.',
      'Track District/State verification status inside your NSP dashboard.',
    ],
    importantDates: {
      status: 'Annual Cycle',
      openDate: 'Typically opens in Q3',
      deadlineDate: 'Check NSP active circular',
      note: 'Exact dates vary each academic cycle; always verify on scholarships.gov.in.',
    },
    officialUrl: 'https://scholarships.gov.in/',
    sourceName: 'National Scholarship Portal (Ministry of Education)',
    verificationDate: '2026-03-10',
    translations: {
      hi: {
        name: 'पीएम-यूएसपी केंद्रीय क्षेत्र छात्रवृत्ति योजना',
        summary:
          'कम आय वाले परिवारों के मेधावी कॉलेज एवं विश्वविद्यालय विद्यार्थियों के लिए वार्षिक वित्तीय सहायता।',
        verifiedTranslation: false,
      },
    },
  },
  {
    slug: 'pragati-scholarship-girls-technical',
    name: 'AICTE Pragati Scholarship for Girl Students',
    departmentName: 'All India Council for Technical Education (AICTE)',
    categorySlug: 'education',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Encourages young women to pursue technical diploma and degree education at AICTE-approved institutions.',
    overview:
      'Pragati provides annual support toward tuition, learning resources, and academic equipment for up to two girl children per family admitted to first year (or second year lateral entry) of technical education.',
    benefits: [
      'Annual scholarship grant to assist with tuition, books, and computer expenses (confirm current annual figure on AICTE/NSP portal).',
      'Covers both technical diploma and undergraduate engineering/technology degrees.',
      'Direct transfer to the student’s verified bank account.',
    ],
    eligibilitySummary:
      'Female students admitted to AICTE-approved degree or diploma courses with annual family income within the notified threshold.',
    eligibilityRules: {
      minAge: 16,
      maxAge: 26,
      states: ['ALL'],
      occupations: ['student'],
      educationLevels: ['class_10', 'class_12', 'diploma', 'undergraduate'],
      maxIncomeInr: 800000,
      genderRequirement: 'female',
      notes: 'Up to two girl children per family are eligible as per AICTE guidelines.',
    },
    documents: [
      {
        name: 'Admission Letter to AICTE-approved Institution',
        required: true,
        purpose: 'Confirms enrolment in an eligible technical course.',
        whereToObtain: 'Admitting college or state counselling authority.',
      },
      {
        name: 'Family Income Certificate',
        required: true,
        purpose: 'Demonstrates income falls below the ₹8,00,000 guideline.',
        whereToObtain: 'State Revenue / Tehsildar portal.',
      },
      {
        name: 'Bank Passbook Copy',
        required: true,
        purpose: 'For Direct Benefit Transfer disbursement.',
        whereToObtain: 'Student’s bank branch.',
      },
    ],
    applicationSteps: [
      'Register on the National Scholarship Portal (scholarships.gov.in).',
      'Choose AICTE — Pragati Scholarship Scheme under Central Schemes.',
      'Submit institution details, income certificate, and tuition fee receipt.',
      'Ensure your institution verifies the application before the portal deadline.',
    ],
    importantDates: {
      status: 'Annual Cycle',
      openDate: 'Follows academic admission cycle',
      deadlineDate: 'Check NSP / AICTE portal',
      note: 'Deadlines are periodically extended; refer to the official AICTE notification.',
    },
    officialUrl: 'https://www.aicte-india.org/schemes/students-development-schemes',
    sourceName: 'AICTE Official Portal',
    verificationDate: '2026-03-04',
  },
  {
    slug: 'sukanya-samriddhi-yojana',
    name: 'Sukanya Samriddhi Yojana',
    departmentName: 'Department of Financial Services, Ministry of Finance',
    categorySlug: 'women-child',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Long-term small-savings account backed by the Government of India dedicated to a girl child’s education and future milestones.',
    overview:
      'Parents or legal guardians can open an account for a girl child below 10 years of age at post offices or authorised commercial banks. The scheme offers compounding interest notified quarterly by the Ministry of Finance.',
    benefits: [
      'Government-backed savings security with quarterly notified interest rates.',
      'Income tax deductions as applicable under current tax provisions.',
      'Partial withdrawal permitted for higher education expenses after turning 18.',
    ],
    eligibilitySummary:
      'Account opened by a parent or legal guardian in the name of a resident Indian girl child below 10 years of age.',
    eligibilityRules: {
      minAge: null,
      maxAge: null,
      states: ['ALL'],
      occupations: ['ALL'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      specialConditions: ['girl_child'],
      notes: 'Maximum of two accounts per family (exceptions apply for twins/triplets).',
    },
    documents: [
      {
        name: 'Birth Certificate of the Girl Child',
        required: true,
        purpose: 'Establishes the child’s age is below 10 years at opening.',
        whereToObtain: 'Municipal corporation or Gram Panchayat registrar.',
      },
      {
        name: 'Parent or Guardian Identity & Address Proof',
        required: true,
        purpose: 'Standard KYC verification for account opening.',
        whereToObtain: 'Issued official ID (Aadhaar / Passport / Voter ID / Driving Licence).',
      },
      {
        name: 'Account Opening Form',
        required: true,
        purpose: 'Form SSA-1 to initiate the savings deposit.',
        whereToObtain: 'India Post office or participating authorised bank.',
      },
    ],
    applicationSteps: [
      'Visit any India Post office or authorised bank branch offering SSY.',
      'Submit the girl child’s birth certificate along with guardian KYC documents.',
      'Deposit the minimum annual opening contribution notified by the Ministry of Finance.',
      'Receive the passbook and manage ongoing annual deposits.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'No fixed closing date',
      note: 'Verify the latest quarterly interest rate on nsiindia.gov.in.',
    },
    officialUrl: 'https://www.nsiindia.gov.in/',
    sourceName: 'National Savings Institute (Ministry of Finance)',
    verificationDate: '2026-02-28',
  },
  {
    slug: 'pmmvy-maternity-benefit',
    name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
    departmentName: 'Ministry of Women and Child Development',
    categorySlug: 'women-child',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Direct maternity cash incentive supporting nutrition, rest, and safe institutional care for pregnant and lactating mothers.',
    overview:
      'Implemented through Anganwadi Centres and health facilities nationwide, PMMVY helps compensate partial wage loss and encourages timely maternal check-ups and child immunisation.',
    benefits: [
      'Direct Benefit Transfer into the mother’s bank or post office account upon meeting health milestones.',
      'Promotes early antenatal registration and institutional delivery care.',
      'Accessible online via the PMMVY citizen portal or offline via local Anganwadi workers.',
    ],
    eligibilitySummary:
      'Pregnant women and lactating mothers meeting the socio-economic priority criteria defined under current Ministry of Women and Child Development guidelines.',
    eligibilityRules: {
      minAge: 18,
      maxAge: 45,
      states: ['ALL'],
      occupations: ['homemaker', 'salaried', 'farmer', 'entrepreneur'],
      educationLevels: ['ALL'],
      maxIncomeInr: 800000,
      genderRequirement: 'female',
      notes: 'Refer to pmmvy.wcd.gov.in for priority category rules covering first and second girl child.',
    },
    documents: [
      {
        name: 'MCP Card (Mother and Child Protection Card)',
        required: true,
        purpose: 'Records pregnancy registration, check-ups, and immunisation.',
        whereToObtain: 'Local Anganwadi Centre or Primary Health Centre (PHC).',
      },
      {
        name: 'Bank or Post Office Account Details',
        required: true,
        purpose: 'Receives DBT maternity instalment transfers.',
        whereToObtain: 'Applicant’s bank branch (must be Aadhaar linked).',
      },
      {
        name: 'Identity Proof & Category Eligibility Document',
        required: true,
        purpose: 'Confirms beneficiary identity and notified priority category.',
        whereToObtain: 'State/Central issuing office.',
      },
    ],
    applicationSteps: [
      'Register pregnancy early at your nearest Anganwadi Centre or health facility.',
      'Apply online at pmmvy.wcd.gov.in or submit the enrolment form to the ASHA/Anganwadi worker.',
      'Record antenatal check-ups and child birth/immunisation milestones on the MCP card.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Apply within notified window post registration',
      note: 'Verify active instalment structure on pmmvy.wcd.gov.in.',
    },
    officialUrl: 'https://pmmvy.wcd.gov.in/',
    sourceName: 'Ministry of Women and Child Development',
    verificationDate: '2026-03-01',
  },
  {
    slug: 'pm-kisan-samman-nidhi',
    name: 'PM-KISAN Samman Nidhi',
    departmentName: 'Department of Agriculture & Farmers Welfare',
    categorySlug: 'agriculture',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Income support initiative providing periodic direct transfers to eligible landholding farmer families across India.',
    overview:
      'Designed to supplement the financial needs of farmers in procuring agricultural inputs, PM-KISAN transfers funds in three equal four-monthly instalments into verified Aadhaar-seeded bank accounts.',
    benefits: [
      'Periodic income assistance paid directly in three instalments each year (confirm latest notified amount on pmkisan.gov.in).',
      '100% Central Sector funding transferred electronically via DBT.',
      'Online e-KYC and beneficiary status tracking.',
    ],
    eligibilitySummary:
      'Landholding farmer families with cultivable land records registered in state land databases, subject to standard exclusion rules.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['farmer'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      specialConditions: ['small_marginal_farmer'],
      notes: 'Certain institutional landholders and income-tax payers are excluded as per official guidelines.',
    },
    documents: [
      {
        name: 'Landholding / RoR / Khatauni Record',
        required: true,
        purpose: 'Establishes ownership of cultivable agricultural land.',
        whereToObtain: 'State Bhulekh / Revenue Land Records portal.',
      },
      {
        name: 'Aadhaar-linked Bank Account',
        required: true,
        purpose: 'Required for electronic DBT instalments and e-KYC.',
        whereToObtain: 'Bank branch or CSC centre.',
      },
      {
        name: 'Mobile Number linked for OTP e-KYC',
        required: true,
        purpose: 'Completes mandatory periodic beneficiary verification.',
        whereToObtain: 'Self-service on pmkisan.gov.in or local CSC.',
      },
    ],
    applicationSteps: [
      'Visit pmkisan.gov.in and select New Farmer Registration (or visit your local CSC / Patwari).',
      'Complete Aadhaar e-KYC verification using OTP or biometric authentication.',
      'Wait for State Nodal Officer verification of land records.',
      'Check instalment status via the Beneficiary Status tab.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Ongoing registration',
      note: 'Instalment release cycles occur three times annually.',
    },
    officialUrl: 'https://pmkisan.gov.in/',
    sourceName: 'PM-KISAN Official Portal',
    verificationDate: '2026-03-11',
  },
  {
    slug: 'pm-fasal-bima-yojana',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    departmentName: 'Ministry of Agriculture & Farmers Welfare',
    categorySlug: 'agriculture',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Comprehensive crop insurance programme shielding farmers against yield loss caused by non-preventable natural risks.',
    overview:
      'PMFBY offers affordable farmer-share premiums for Kharif, Rabi, and commercial/horticultural crops across participating states and notified insurance units.',
    benefits: [
      'Capped farmer-share premium with remaining actuarial premium subsidised by governments.',
      'Covers sowing risks, standing crop losses, post-harvest risks, and localised calamities.',
      'Dedicated digital claim reporting through the Crop Insurance app and portal.',
    ],
    eligibilitySummary:
      'Sharecroppers, tenant farmers, and landowning farmers growing notified crops in notified areas of participating states.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['farmer'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      specialConditions: ['small_marginal_farmer', 'rural_household'],
      notes: 'State participation and crop notification vary by season; verify active state list on pmfby.gov.in.',
    },
    documents: [
      {
        name: 'Land Record / Lease / Sowing Certificate',
        required: true,
        purpose: 'Confirms crop cultivation on the insured parcel.',
        whereToObtain: 'State Revenue portal or local agricultural officer.',
      },
      {
        name: 'Bank Account Passbook',
        required: true,
        purpose: 'Enables premium payment and direct claim settlement.',
        whereToObtain: 'Farmer’s bank branch.',
      },
    ],
    applicationSteps: [
      'Check if your state and crop are notified for the current Kharif or Rabi season.',
      'Apply online at pmfby.gov.in, via the Crop Insurance mobile app, or through a CSC/bank.',
      'Retain the acknowledgement receipt containing your policy number.',
    ],
    importantDates: {
      status: 'Annual Cycle',
      openDate: 'Separate Kharif and Rabi windows',
      deadlineDate: 'Check district cut-off date',
      note: 'Cut-off dates are state-notified; confirm on pmfby.gov.in before sowing closes.',
    },
    officialUrl: 'https://pmfby.gov.in/',
    sourceName: 'PMFBY Official Portal',
    verificationDate: '2026-03-07',
  },
  {
    slug: 'pm-mudra-yojana',
    name: 'Pradhan Mantri MUDRA Yojana (PMMY)',
    departmentName: 'Department of Financial Services, Ministry of Finance',
    categorySlug: 'business',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Institutional credit access for non-corporate, non-farm small and micro enterprises across Shishu, Kishor, and Tarun categories.',
    overview:
      'PMMY facilitates collateral-free micro-business loans through scheduled commercial banks, regional rural banks, small finance banks, MFIs, and NBFCs for income-generating ventures.',
    benefits: [
      'Structured loan tiers matching business stage (verify current upper limits on mudra.org.in).',
      'No collateral requirement under standard MUDRA refinancing guidelines.',
      'Accessible through both local bank branches and the JanSamarth portal.',
    ],
    eligibilitySummary:
      'Indian citizens with a viable non-farm micro or small business plan in manufacturing, trading, services, or allied sectors.',
    eligibilityRules: {
      minAge: 18,
      maxAge: 65,
      states: ['ALL'],
      occupations: ['entrepreneur', 'job_seeker'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      specialConditions: ['startup_founder'],
      notes: 'Loan approval and interest rate are assessed by the lending institution.',
    },
    documents: [
      {
        name: 'Business Plan / Activity Outline',
        required: true,
        purpose: 'Explains the micro-enterprise model, working capital, and projected cashflow.',
        whereToObtain: 'Prepared by the applicant.',
      },
      {
        name: 'Identity & Address Proof',
        required: true,
        purpose: 'KYC compliance for lending institutions.',
        whereToObtain: 'Issued official ID documents.',
      },
      {
        name: 'Business Registration / Udyam Certificate (if active)',
        required: false,
        purpose: 'Strengthens enterprise profile for existing businesses.',
        whereToObtain: 'udyamregistration.gov.in',
        guidanceUrl: 'https://udyamregistration.gov.in/',
      },
    ],
    applicationSteps: [
      'Check eligibility and compare lenders on the JanSamarth portal (jansamarth.in).',
      'Prepare your concise business plan and quotation for equipment if applicable.',
      'Submit application online or visit a nearby participating bank branch.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'No fixed closing date',
      note: 'Confirm latest category thresholds on mudra.org.in.',
    },
    officialUrl: 'https://www.mudra.org.in/',
    sourceName: 'MUDRA Official Portal',
    verificationDate: '2026-03-08',
  },
  {
    slug: 'stand-up-india',
    name: 'Stand-Up India Scheme',
    departmentName: 'Department of Financial Services, Ministry of Finance',
    categorySlug: 'business',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Bank loan facilitation dedicated to women entrepreneurs and SC/ST founders establishing greenfield enterprises.',
    overview:
      'Stand-Up India connects eligible first-time founders in manufacturing, services, agri-allied, or trading sectors with handholding agencies and participating bank branches for greenfield ventures.',
    benefits: [
      'Composite bank loans covering term loan and working capital needs (confirm latest notified band on standupmitra.in).',
      'Handholding support covering DPR preparation, training, and mentoring.',
      'Digital lender matching through Stand-Up Mitra portal.',
    ],
    eligibilitySummary:
      'SC/ST and/or women entrepreneurs aged 18 or above setting up a greenfield enterprise where at least 51% stake is held by them.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['entrepreneur'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      specialConditions: ['startup_founder', 'sc_st_obc'],
      notes: 'Open to women entrepreneurs from any community and SC/ST entrepreneurs of any gender; applicant must not be in default to any bank.',
    },
    documents: [
      {
        name: 'Project Report / DPR',
        required: true,
        purpose: 'Details capital expenditure and business viability.',
        whereToObtain: 'Prepared by applicant or handholding agency on Stand-Up Mitra.',
      },
      {
        name: 'Proof of Social Category (where applicable)',
        required: false,
        purpose: 'Required if applying under the SC/ST entrepreneur track.',
        whereToObtain: 'Local Revenue / Competent Authority.',
      },
      {
        name: 'Entity Incorporation / Partnership Deed',
        required: true,
        purpose: 'Confirms majority shareholding by eligible founder.',
        whereToObtain: 'Registrar / MCA / Udyam portal.',
      },
    ],
    applicationSteps: [
      'Register on standupmitra.in to access readiness checklists and mentoring support.',
      'Connect with a nearby Lead District Manager (LDM) or participating bank branch.',
      'Submit greenfield project report and KYC documentation for credit appraisal.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'No fixed closing date',
      note: 'Final sanction terms are determined by the lending bank.',
    },
    officialUrl: 'https://www.standupmitra.in/',
    sourceName: 'Stand-Up Mitra Portal',
    verificationDate: '2026-03-02',
  },
  {
    slug: 'national-career-service-portal',
    name: 'National Career Service (NCS)',
    departmentName: 'Ministry of Labour and Employment',
    categorySlug: 'employment',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'One-stop digital platform connecting job seekers, career counsellors, skill providers, and verified employers across India.',
    overview:
      'NCS modernises employment exchanges with free registration, job fair listings, career guidance resources, and integration with state employment portals.',
    benefits: [
      'Free access to job listings across private and public sectors.',
      'Local career counselling centres and online career fairs.',
      'Digital profile creation accessible across India.',
    ],
    eligibilitySummary:
      'Open to Indian citizens seeking employment, internships, skill guidance, or career counselling.',
    eligibilityRules: {
      minAge: 16,
      maxAge: 60,
      states: ['ALL'],
      occupations: ['job_seeker', 'student'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
    },
    documents: [
      {
        name: 'Education Qualification Certificates',
        required: true,
        purpose: 'Helps match candidates with appropriate employer roles.',
        whereToObtain: 'School board, university, or DigiLocker.',
      },
      {
        name: 'Resume / CV',
        required: false,
        purpose: 'Enables quicker employer applications.',
        whereToObtain: 'Self-prepared or built inside NCS profile.',
      },
    ],
    applicationSteps: [
      'Create a Jobseeker account on ncs.gov.in using mobile/email verification.',
      'Complete education, skills, and preferred city details.',
      'Apply to active vacancies and register for upcoming Model Career Centre job fairs.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Ongoing',
      note: 'Individual job vacancies carry employer-specified closing dates.',
    },
    officialUrl: 'https://www.ncs.gov.in/',
    sourceName: 'National Career Service Portal',
    verificationDate: '2026-03-09',
  },
  {
    slug: 'pmkvy-skill-india',
    name: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY)',
    departmentName: 'Ministry of Skill Development and Entrepreneurship',
    categorySlug: 'employment',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Industry-aligned short-term skill training and Recognition of Prior Learning certification for Indian youth.',
    overview:
      'Delivered through Skill India Digital Hub and accredited training centres, PMKVY equips learners with practical trade certifications aligned to National Skills Qualification Framework standards.',
    benefits: [
      'Industry-recognised skill certification upon assessment completion.',
      'Access to free digital courses and physical training centre batches.',
      'Supports career transitions for youth and informal workers.',
    ],
    eligibilitySummary:
      'Indian youth seeking job-ready skill certification or recognition of existing trade experience.',
    eligibilityRules: {
      minAge: 15,
      maxAge: 45,
      states: ['ALL'],
      occupations: ['job_seeker', 'student', 'salaried'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
    },
    documents: [
      {
        name: 'Identity Proof',
        required: true,
        purpose: 'Candidate registration and e-KYC on Skill India Digital.',
        whereToObtain: 'Issued official ID.',
      },
      {
        name: 'Bank Account Details',
        required: true,
        purpose: 'For applicable training allowances or assessment verification.',
        whereToObtain: 'Candidate’s bank branch.',
      },
    ],
    applicationSteps: [
      'Register on Skill India Digital Hub (skillindiadigital.gov.in).',
      'Explore accredited training centres and open courses by sector and district.',
      'Enrol in a cohort and complete assessment to receive your NSQF certificate.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Batch-wise enrolment',
      note: 'Course seat availability varies by district training centre.',
    },
    officialUrl: 'https://www.skillindiadigital.gov.in/',
    sourceName: 'Skill India Digital Hub',
    verificationDate: '2026-03-05',
  },
  {
    slug: 'pm-awas-yojana-urban',
    name: 'Pradhan Mantri Awas Yojana — Urban',
    departmentName: 'Ministry of Housing and Urban Affairs',
    categorySlug: 'housing',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Affordable housing mission supporting eligible urban families without a pucca house to build or acquire a home.',
    overview:
      'PMAY-Urban coordinates through Urban Local Bodies and state housing missions to deliver beneficiary-led construction assistance, affordable housing partnerships, and interest subsidy pathways.',
    benefits: [
      'Central assistance structured by income group and housing vertical.',
      'Encourages female ownership or co-ownership of assisted dwellings.',
      'Transparent online status tracking through the PMAY-U portal.',
    ],
    eligibilitySummary:
      'Urban households in eligible income categories who do not own a pucca house anywhere in India.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['ALL'],
      educationLevels: ['ALL'],
      maxIncomeInr: 900000,
      genderRequirement: 'ALL',
      specialConditions: ['first_time_homebuyer'],
      notes: 'Exact vertical income limits and phase criteria are notified on pmay-urban.gov.in.',
    },
    documents: [
      {
        name: 'Family Income Proof',
        required: true,
        purpose: 'Determines EWS/LIG/MIG vertical classification.',
        whereToObtain: 'State Revenue Office / salary slips / self-affidavit as notified.',
      },
      {
        name: 'Identity & Urban Residence Proof',
        required: true,
        purpose: 'Verifies household members and urban municipality jurisdiction.',
        whereToObtain: 'Issued official ID / utility record.',
      },
      {
        name: 'Affidavit of No Pucca House',
        required: true,
        purpose: 'Confirms first-time housing assistance eligibility.',
        whereToObtain: 'Submitted via ULB / portal format.',
      },
    ],
    applicationSteps: [
      'Confirm active enrolment phase and vertical criteria on pmay-urban.gov.in.',
      'Submit application online or through your local Urban Local Body / CSC.',
      'Complete physical verification and track sanction status with your assessment ID.',
    ],
    importantDates: {
      status: 'Check Portal',
      openDate: 'Phase-wise notifications',
      deadlineDate: 'Check municipal circular',
      note: 'Always confirm the active PMAY-U vertical availability in your city.',
    },
    officialUrl: 'https://pmay-urban.gov.in/',
    sourceName: 'Ministry of Housing and Urban Affairs',
    verificationDate: '2026-03-03',
  },
  {
    slug: 'ayushman-bharat-pmjay',
    name: 'Ayushman Bharat — PM-JAY',
    departmentName: 'National Health Authority, Ministry of Health & Family Welfare',
    categorySlug: 'healthcare',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Cashless secondary and tertiary hospitalisation cover at empanelled public and private hospitals across India.',
    overview:
      'PM-JAY provides family-floater health protection to eligible vulnerable families identified via SECC criteria, state-aligned databases, and notified senior citizen provisions.',
    benefits: [
      'Cashless hospitalisation coverage for empanelled medical and surgical packages.',
      'Portability across empanelled hospitals nationwide.',
      'Covers pre- and post-hospitalisation diagnostics as defined in package rules.',
    ],
    eligibilitySummary:
      'Families identified under notified deprivation/occupational databases or eligible senior citizen provisions confirmed on beneficiary.nha.gov.in.',
    eligibilityRules: {
      minAge: null,
      maxAge: null,
      states: ['ALL'],
      occupations: ['ALL'],
      educationLevels: ['ALL'],
      maxIncomeInr: 250000,
      genderRequirement: 'ALL',
      specialConditions: ['bpl_card'],
      notes: 'Senior citizen coverage rules (70+) and state co-branded extensions may apply separately; verify via official portal.',
    },
    documents: [
      {
        name: 'Ration Card / Family ID',
        required: true,
        purpose: 'Links family members inside the beneficiary database.',
        whereToObtain: 'State Food & Civil Supplies department.',
      },
      {
        name: 'Identity Proof (for e-KYC card issuance)',
        required: true,
        purpose: 'Issues the individual Ayushman card.',
        whereToObtain: 'Issued official ID.',
      },
    ],
    applicationSteps: [
      'Visit beneficiary.nha.gov.in to check if your family appears in the beneficiary list.',
      'Complete e-KYC online or at an empanelled hospital Ayushman Mitra desk / CSC.',
      'Download your Ayushman Card for cashless admission at empanelled facilities.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Ongoing',
      note: 'Check state-specific implementation notes on pmjay.gov.in.',
    },
    officialUrl: 'https://pmjay.gov.in/',
    sourceName: 'National Health Authority (PM-JAY)',
    verificationDate: '2026-03-10',
  },
  {
    slug: 'atal-pension-yojana',
    name: 'Atal Pension Yojana (APY)',
    departmentName: 'Pension Fund Regulatory and Development Authority (PFRDA)',
    categorySlug: 'social-security',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Voluntary pension scheme offering structured monthly retirement income for workers across the unorganised sector.',
    overview:
      'Subscribers aged 18–40 contribute monthly, quarterly, or half-yearly through auto-debit from their savings bank account to receive a defined monthly pension upon turning 60.',
    benefits: [
      'Predictable monthly pension slabs starting after age 60.',
      'Spouse pension continuation and nominee corpus protection as per scheme rules.',
      'Automated contribution management via bank or post office account.',
    ],
    eligibilitySummary:
      'Indian citizens aged 18–40 years holding an active savings bank account and meeting current tax-payer eligibility rules.',
    eligibilityRules: {
      minAge: 18,
      maxAge: 40,
      states: ['ALL'],
      occupations: ['salaried', 'farmer', 'entrepreneur', 'homemaker', 'job_seeker'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      notes: 'Income-tax payers are restricted from fresh enrolment as per Ministry of Finance notification.',
    },
    documents: [
      {
        name: 'Savings Bank Account / Post Office Account',
        required: true,
        purpose: 'Supports periodic auto-debit contributions.',
        whereToObtain: 'Any participating bank branch.',
      },
      {
        name: 'Active Mobile Number & Identity Proof',
        required: true,
        purpose: 'Enables PRAN alerts and KYC verification.',
        whereToObtain: 'Bank KYC record.',
      },
    ],
    applicationSteps: [
      'Visit your bank branch or log in to supported net-banking / e-APY portal.',
      'Choose your desired pension slab and nominee details.',
      'Enable auto-debit and record your Permanent Retirement Account Number (PRAN).',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Ongoing for ages 18–40',
      note: 'Contribution amount depends on entry age and chosen pension slab.',
    },
    officialUrl: 'https://www.npscra.nsdl.co.in/scheme-details.php',
    sourceName: 'PFRDA / NPS CRA Official Portal',
    verificationDate: '2026-02-26',
  },
  {
    slug: 'karnataka-yuva-nidhi',
    name: 'Karnataka Yuva Nidhi (State Guarantee)',
    departmentName: 'Department of Skill Development, Government of Karnataka',
    categorySlug: 'employment',
    governmentLevel: 'State',
    statesCovered: ['Karnataka'],
    summary:
      'Transitional financial assistance and skill linkage for recent degree and diploma graduates domiciled in Karnataka.',
    overview:
      'Administered through the Seva Sindhu portal, Yuva Nidhi supports eligible unemployed graduates and diploma holders for up to two years while encouraging skill enhancement and career readiness.',
    benefits: [
      'Monthly direct assistance for eligible graduates and diploma holders (confirm exact rates on Seva Sindhu).',
      'Integrated skill-training and placement outreach across Karnataka.',
      'Digital monthly self-declaration process.',
    ],
    eligibilitySummary:
      'Karnataka-domiciled graduates and diploma holders who remain unemployed after the notified waiting period post passing examination.',
    eligibilityRules: {
      minAge: 18,
      maxAge: 35,
      states: ['Karnataka'],
      occupations: ['job_seeker', 'student'],
      educationLevels: ['diploma', 'undergraduate', 'postgraduate'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      notes: 'Verify qualifying graduation batch year and domicile duration rules on sevasindhu.karnataka.gov.in.',
    },
    documents: [
      {
        name: 'Karnataka Domicile / Study Certificate',
        required: true,
        purpose: 'Confirms state residency and schooling criteria.',
        whereToObtain: 'Academic institution or Nadakacheri portal.',
      },
      {
        name: 'Degree or Diploma Marks Card',
        required: true,
        purpose: 'Verifies qualifying year of completion.',
        whereToObtain: 'University / Board or DigiLocker.',
      },
      {
        name: 'Bank Account linked for DBT',
        required: true,
        purpose: 'Monthly transfer of approved assistance.',
        whereToObtain: 'Applicant’s bank branch.',
      },
    ],
    applicationSteps: [
      'Log in to Seva Sindhu Guarantee Schemes portal (sevasindhugs.karnataka.gov.in).',
      'Select Yuva Nidhi and complete e-KYC plus academic verification.',
      'Submit monthly unemployment self-declaration as instructed on the portal.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open for qualifying batches',
      deadlineDate: 'Check Seva Sindhu notification',
      note: 'Subject to active Government of Karnataka orders.',
    },
    officialUrl: 'https://sevasindhu.karnataka.gov.in/',
    sourceName: 'Seva Sindhu — Government of Karnataka',
    verificationDate: '2026-03-06',
    translations: {
      kn: {
        name: 'ಕರ್ನಾಟಕ ಯುವ ನಿಧಿ ಯೋಜನೆ',
        summary: 'ಕರ್ನಾಟಕದ ಅರ್ಹ ಪದವೀಧರ ಮತ್ತು ಡಿಪ್ಲೊಮಾ ಯುವಜನತೆಗೆ ತಾತ್ಕಾಲಿಕ ಆರ್ಥಿಕ ನೆರವು ಮತ್ತು ಕೌಶಲ್ಯ ಸಂಪರ್ಕ.',
        verifiedTranslation: false,
      },
    },
  },
  {
    slug: 'maharashtra-mahadbt-post-matric',
    name: 'Maharashtra MahaDBT Post-Matric Scholarship',
    departmentName: 'Social Justice & Special Assistance Dept, Govt of Maharashtra',
    categorySlug: 'education',
    governmentLevel: 'State',
    statesCovered: ['Maharashtra'],
    summary:
      'Unified state scholarship portal covering tuition reimbursement and maintenance support for eligible Maharashtra students.',
    overview:
      'MahaDBT consolidates post-matric scholarships from multiple Maharashtra departments so students can apply once, track institutional scrutiny, and receive funds electronically.',
    benefits: [
      'Tuition and examination fee coverage aligned to category and institution type.',
      'Maintenance allowance for eligible day scholars and hostellers.',
      'Single-window departmental matching on MahaDBT.',
    ],
    eligibilitySummary:
      'Students domiciled in Maharashtra pursuing recognised post-matric courses who satisfy category and family income criteria.',
    eligibilityRules: {
      minAge: 15,
      maxAge: 35,
      states: ['Maharashtra'],
      occupations: ['student'],
      educationLevels: ['class_10', 'class_12', 'diploma', 'undergraduate', 'postgraduate'],
      maxIncomeInr: 800000,
      genderRequirement: 'ALL',
      specialConditions: ['sc_st_obc'],
      notes: 'Exact income ceilings vary across SC, ST, OBC, VJNT, SBC, and EBC schemes.',
    },
    documents: [
      {
        name: 'Maharashtra Domicile Certificate',
        required: true,
        purpose: 'Establishes state eligibility.',
        whereToObtain: 'Aaple Sarkar portal / Tehsildar office.',
      },
      {
        name: 'Income Certificate (Competent Authority)',
        required: true,
        purpose: 'Validates family income bracket for the chosen scheme.',
        whereToObtain: 'Aaple Sarkar e-district portal.',
      },
      {
        name: 'Caste / Category Certificate (if applicable)',
        required: false,
        purpose: 'Required for reserved-category post-matric scholarships.',
        whereToObtain: 'Competent Revenue Authority.',
      },
    ],
    applicationSteps: [
      'Register on mahadbt.maharashtra.gov.in and verify mobile/email.',
      'Complete personal, address, income, and academic profile tabs.',
      'Browse recommended schemes and submit before the academic cycle deadline.',
    ],
    importantDates: {
      status: 'Annual Cycle',
      openDate: 'Academic year start',
      deadlineDate: 'Verify on MahaDBT portal',
      note: 'Deadlines vary by department and renewal status.',
    },
    officialUrl: 'https://mahadbt.maharashtra.gov.in/',
    sourceName: 'MahaDBT — Government of Maharashtra',
    verificationDate: '2026-03-04',
  },
  {
    slug: 'tamil-nadu-pudhumai-penn',
    name: 'Moovalur Ramamirtham Pudhumai Penn Scheme',
    departmentName: 'Department of Social Welfare & Women Empowerment, Tamil Nadu',
    categorySlug: 'women-child',
    governmentLevel: 'State',
    statesCovered: ['Tamil Nadu'],
    summary:
      'Supports young women from government schools in Tamil Nadu to continue into undergraduate, diploma, and ITI studies.',
    overview:
      'Pudhumai Penn offers monthly direct educational support to eligible female students who studied Classes 6–12 in government schools and enrolled in recognised higher education.',
    benefits: [
      'Monthly direct bank transfer throughout the duration of undergraduate/diploma/ITI study.',
      'Reduces financial barriers to higher education completion for young women.',
      'Coordinated directly through college nodal officers.',
    ],
    eligibilitySummary:
      'Female students who completed Classes 6 to 12 in Tamil Nadu government schools and are enrolled in recognised higher education institutions.',
    eligibilityRules: {
      minAge: 16,
      maxAge: 25,
      states: ['Tamil Nadu'],
      occupations: ['student'],
      educationLevels: ['class_12', 'diploma', 'undergraduate'],
      maxIncomeInr: null,
      genderRequirement: 'female',
      notes: 'Confirm school enrolment verification rules (EMIS ID) via your college nodal officer.',
    },
    documents: [
      {
        name: 'School Transfer / Study Certificate (Classes 6–12)',
        required: true,
        purpose: 'Verifies attendance in eligible government schools.',
        whereToObtain: 'School / EMIS verification record.',
      },
      {
        name: 'College Bonafide Enrolment Certificate',
        required: true,
        purpose: 'Confirms current enrolment in degree/diploma/ITI.',
        whereToObtain: 'College nodal officer.',
      },
      {
        name: 'Bank Account Details',
        required: true,
        purpose: 'For direct monthly educational transfer.',
        whereToObtain: 'Student’s bank branch.',
      },
    ],
    applicationSteps: [
      'Contact the Pudhumai Penn Nodal Officer at your college.',
      'Submit EMIS details, school history, and bank account verification.',
      'Track portal approval status through penkalvi.tn.gov.in.',
    ],
    importantDates: {
      status: 'Annual Cycle',
      openDate: 'Follows college admission cycle',
      deadlineDate: 'Verify via college nodal office',
      note: 'Check official updates from the Government of Tamil Nadu Social Welfare Department.',
    },
    officialUrl: 'https://www.tn.gov.in/',
    sourceName: 'Government of Tamil Nadu Portal',
    verificationDate: '2026-03-01',
  },
  {
    slug: 'pm-svanidhi-street-vendors',
    name: 'PM SVANidhi — Micro-Credit for Street Vendors',
    departmentName: 'Ministry of Housing and Urban Affairs',
    categorySlug: 'business',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Collateral-free working capital micro-credit supporting urban street vendors to sustain and grow their livelihoods.',
    overview:
      'Administered with Urban Local Bodies and participating lenders, PM SVANidhi provides progressive working capital loans, interest subsidy incentives for timely repayment, and rewards for regular digital transactions.',
    benefits: [
      'Progressive collateral-free working capital loan tranches.',
      'Interest subsidy support for regular repayment behaviour.',
      'Digital transaction cashback incentives linked to verified accounts.',
    ],
    eligibilitySummary:
      'Street vendors operating in urban areas with a Certificate of Vending, Identity Card, or Letter of Recommendation issued by the Urban Local Body.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['entrepreneur', 'salaried'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      notes: 'Confirm active loan tranche ceilings and digital incentive terms on pmsvanidhi.mohua.gov.in.',
    },
    documents: [
      {
        name: 'Certificate of Vending / Letter of Recommendation',
        required: true,
        purpose: 'Confirms recognised urban street vendor status.',
        whereToObtain: 'Urban Local Body (ULB) or Town Vending Committee.',
      },
      {
        name: 'Identity & Bank Account Proof',
        required: true,
        purpose: 'Enables KYC and direct loan disbursement.',
        whereToObtain: 'Issued official ID and active savings account.',
      },
    ],
    applicationSteps: [
      'Confirm vendor listing status on pmsvanidhi.mohua.gov.in or at your ULB desk.',
      'Submit the online application with mobile OTP and KYC details.',
      'Track lender sanction and repayment subsidy updates inside the vendor portal.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open as notified by MoHUA',
      deadlineDate: 'Check pmsvanidhi.mohua.gov.in',
      note: 'Cross-referenced with myScheme and Ministry of Housing and Urban Affairs.',
    },
    officialUrl: 'https://pmsvanidhi.mohua.gov.in/',
    sourceName: 'PM SVANidhi Portal (MoHUA) / myScheme',
    verificationDate: '2026-03-11',
  },
  {
    slug: 'startup-india-seed-fund',
    name: 'Startup India Seed Fund Scheme (SISFS)',
    departmentName: 'Department for Promotion of Industry and Internal Trade (DPIIT)',
    categorySlug: 'business',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'Early-stage financial assistance for DPIIT-recognised startups toward proof of concept, prototyping, and market entry.',
    overview:
      'SISFS channels seed funding through approved incubators across India so innovative early-stage startups can validate ideas and reach commercial readiness before seeking angel or venture investment.',
    benefits: [
      'Grant and convertible debenture/debt pathways distributed through approved incubators.',
      'Mentorship and infrastructure access via selected Startup India incubators.',
      'Transparent online application and incubator selection workflow.',
    ],
    eligibilitySummary:
      'DPIIT-recognised Indian startups incorporated within the notified window with at least 51% Indian promoter shareholding and a technology-led scalable product.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['entrepreneur'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      specialConditions: ['startup_founder'],
      notes: 'Verify incorporation window and prior-funding limits on seedfund.startupindia.gov.in.',
    },
    documents: [
      {
        name: 'DPIIT Recognition Certificate',
        required: true,
        purpose: 'Establishes recognised startup status under Startup India.',
        whereToObtain: 'startupindia.gov.in',
        guidanceUrl: 'https://www.startupindia.gov.in/',
      },
      {
        name: 'Incorporation Certificate & Cap Table',
        required: true,
        purpose: 'Confirms incorporation date and majority Indian shareholding.',
        whereToObtain: 'Ministry of Corporate Affairs / company filings.',
      },
      {
        name: 'Startup Pitch Deck & Utilisation Plan',
        required: true,
        purpose: 'Explains prototype milestones and proposed fund deployment.',
        whereToObtain: 'Prepared by founders.',
      },
    ],
    applicationSteps: [
      'Obtain DPIIT Startup Recognition on startupindia.gov.in if not already registered.',
      'Create a Seed Fund applicant profile on seedfund.startupindia.gov.in.',
      'Select up to three preferred approved incubators and submit your application.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Incubator review cycles',
      note: 'Final selection is carried out independently by participating incubators.',
    },
    officialUrl: 'https://seedfund.startupindia.gov.in/',
    sourceName: 'Startup India Seed Fund Portal (DPIIT)',
    verificationDate: '2026-03-09',
  },
  {
    slug: 'west-bengal-kanyashree-prakalpa',
    name: 'West Bengal Kanyashree Prakalpa',
    departmentName: 'Department of Women & Child Development and Social Welfare, West Bengal',
    categorySlug: 'women-child',
    governmentLevel: 'State',
    statesCovered: ['West Bengal'],
    summary:
      'Conditional cash transfer programme encouraging adolescent girls in West Bengal to continue education and delay early marriage.',
    overview:
      'Kanyashree provides annual scholarships and a one-time grant for unmarried young women domiciled in West Bengal who remain enrolled in recognised secondary, higher secondary, vocational, or college education.',
    benefits: [
      'Annual scholarship grant for eligible enrolled adolescent girls (ages 13–18).',
      'One-time grant upon turning 18 subject to continued study/vocational enrolment and marital status criteria.',
      'Direct transfer into the student’s personal bank account.',
    ],
    eligibilitySummary:
      'Unmarried female students domiciled in West Bengal enrolled in recognised educational or vocational institutions meeting family income and age rules.',
    eligibilityRules: {
      minAge: 13,
      maxAge: 20,
      states: ['West Bengal'],
      occupations: ['student'],
      educationLevels: ['below_10th', 'class_10', 'class_12', 'diploma', 'undergraduate'],
      maxIncomeInr: 120000,
      genderRequirement: 'female',
      specialConditions: ['girl_child'],
      notes: 'Verify current institutional exceptions and exact income ceiling on wbkanyashree.gov.in.',
    },
    documents: [
      {
        name: 'Age Proof / Birth Certificate',
        required: true,
        purpose: 'Confirms qualifying age bracket (K1/K2/K3 tracks).',
        whereToObtain: 'Local municipal/panchayat registrar.',
      },
      {
        name: 'Student’s Personal Bank Passbook',
        required: true,
        purpose: 'Receives direct scholarship transfers.',
        whereToObtain: 'Applicant’s bank branch.',
      },
      {
        name: 'School / Institution Enrolment Confirmation',
        required: true,
        purpose: 'Verified directly through the institution head.',
        whereToObtain: 'Enrolled school, college, or vocational centre.',
      },
    ],
    applicationSteps: [
      'Collect the application form from your enrolled school, college, or training institute.',
      'Submit age proof, bank details, and parent declaration to the head of institution.',
      'Track verification and disbursement status through wbkanyashree.gov.in.',
    ],
    importantDates: {
      status: 'Annual Cycle',
      openDate: 'Follows academic year',
      deadlineDate: 'Check institution / portal notice',
      note: 'Cross-referenced with West Bengal official portal and myScheme.',
    },
    officialUrl: 'https://www.wbkanyashree.gov.in/',
    sourceName: 'Kanyashree Prakalpa — Govt of West Bengal',
    verificationDate: '2026-03-08',
    translations: {
      bn: {
        name: 'কন্যাশ্রী প্রকল্প (পশ্চিমবঙ্গ)',
        summary: 'পশ্চিমবঙ্গের ছাত্রীদের পড়াশোনা চালিয়ে যেতে উৎসাহিত করতে বার্ষিক বৃত্তি ও এককালীন সহায়তা প্রকল্প।',
        verifiedTranslation: false,
      },
    },
  },
  {
    slug: 'pm-surya-ghar-muft-bijli',
    name: 'PM Surya Ghar: Muft Bijli Yojana',
    departmentName: 'Ministry of New and Renewable Energy (MNRE)',
    categorySlug: 'housing',
    governmentLevel: 'Central',
    statesCovered: ['ALL'],
    summary:
      'National rooftop solar subsidy programme helping residential households adopt clean solar electricity and reduce monthly power bills.',
    overview:
      'Households with an eligible residential electricity connection can apply online through the National Portal to install rooftop solar panels via empanelled vendors and receive direct central financial assistance.',
    benefits: [
      'Central capital subsidy tiered by installed residential rooftop solar capacity.',
      'Lower ongoing household electricity bills with net-metering credit options.',
      'Single-window digital tracking for DISCOM feasibility and subsidy release.',
    ],
    eligibilitySummary:
      'Indian residential homeowners possessing a suitable roof and an active domestic electricity connection who have not previously claimed another rooftop solar subsidy.',
    eligibilityRules: {
      minAge: 18,
      maxAge: null,
      states: ['ALL'],
      occupations: ['ALL'],
      educationLevels: ['ALL'],
      maxIncomeInr: null,
      genderRequirement: 'ALL',
      notes: 'Confirm active state DISCOM net-metering guidelines and exact subsidy slabs on pmsuryaghar.gov.in.',
    },
    documents: [
      {
        name: 'Recent Residential Electricity Bill',
        required: true,
        purpose: 'Identifies the domestic consumer number and connected load.',
        whereToObtain: 'State electricity distribution company (DISCOM).',
      },
      {
        name: 'Roof Ownership / Residence Proof',
        required: true,
        purpose: 'Verifies eligibility to install a rooftop system.',
        whereToObtain: 'Property record or municipal receipt.',
      },
      {
        name: 'Bank Account Details',
        required: true,
        purpose: 'Enables direct subsidy disbursement after commissioning.',
        whereToObtain: 'Applicant’s bank branch.',
      },
    ],
    applicationSteps: [
      'Register on pmsuryaghar.gov.in using your state, DISCOM, and consumer number.',
      'Submit installation request and wait for online technical feasibility approval.',
      'Install through a registered vendor, complete net-metering inspection, and claim subsidy.',
    ],
    importantDates: {
      status: 'Rolling',
      openDate: 'Open year-round',
      deadlineDate: 'Ongoing national mission',
      note: 'Cross-referenced with MNRE official portal and myScheme.',
    },
    officialUrl: 'https://pmsuryaghar.gov.in/',
    sourceName: 'PM Surya Ghar Portal (MNRE) / myScheme',
    verificationDate: '2026-03-11',
  },
];

