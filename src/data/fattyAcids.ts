export type FattyAcidCategory =
  | 'scfa_mcfa'
  | 'lcfa_saturated'
  | 'mufa'
  | 'pufa'
  | 'odd_chain'
  | 'vlcfa';

export type POConvention = 'modern' | 'classic';

export interface DoubleBond {
  /** Carbon position from carboxyl end (e.g., 9 for Delta-9) */
  position: number;
  config: 'cis' | 'trans';
}

export interface FattyAcid {
  id: string;
  arabicName: string;
  englishName: string;
  systematicName: string;
  notation: string;
  omegaNotation?: string;
  category: FattyAcidCategory;
  categoryLabel: string;
  carbons: number;
  doubleBonds: DoubleBond[];
  sources: string;
  biochemicalNote: string;
  /** True if chain >= 22 carbons and physiologically initiates in peroxisomes */
  usesPeroxisomePhysiologically?: boolean;
}

export interface ATPBreakdown {
  poConvention: POConvention;
  nadhFactor: number;
  fadhFactor: number;
  gtpFactor: number;
  carbons: number;
  isOddChain: boolean;
  doubleBondCount: number;
  oddPositionDoubleBonds: number;
  evenPositionDoubleBonds: number;
  /** Number of beta-oxidation cleavage cycles */
  betaCycles: number;
  acetylCoACount: number;
  propionylCoACount: number;
  requiresCarnitine: boolean;
  peroxisomalCycles: number;
  mitochondrialCycles: number;
  // Energy currency counts
  activationCostATP: number; // Always -2 (ATP -> AMP + PPi)
  betaOxidationFADH2Raw: number;
  betaOxidationNADH: number;
  isomeraseFADH2Loss: number;
  reductaseNADPHCost: number; // Equivalent to NADH cost
  peroxisomeFADH2Loss: number;
  tcaNADH: number;
  tcaFADH2: number;
  tcaGTP: number;
  // Propionyl-CoA -> Succinyl-CoA -> OAA
  propionylCarboxylaseCostATP: number;
  propionylGTP: number;
  propionylFADH2: number;
  propionylNADH: number;
  // Totals
  totalNADH: number;
  totalFADH2: number;
  totalGTP: number;
  grossATP: number;
  netATP: number;
  atpPerCarbon: number;
  molarMass: number;
  molesATPPer100g: number;
}

export const CATEGORY_LABELS: Record<FattyAcidCategory | 'all', string> = {
  all: 'جميع الأنواع',
  scfa_mcfa: 'قصيرة ومتوسطة السلسلة',
  lcfa_saturated: 'مشبعة طويلة السلسلة',
  mufa: 'أحادية عدم الإشباع',
  pufa: 'متعددة (أوميغا 3 و 6)',
  odd_chain: 'فردية السلسلة',
  vlcfa: 'طويلة السلسلة جداً',
};

export const FATTY_ACIDS: FattyAcid[] = [
  {
    id: 'butyric',
    arabicName: 'حمض البوتيريك',
    englishName: 'Butyric acid',
    systematicName: 'Butanoic acid',
    notation: 'C4:0',
    category: 'scfa_mcfa',
    categoryLabel: 'مشبع قصير السلسلة',
    carbons: 4,
    doubleBonds: [],
    sources: 'الزبدة الطبيعية، ألياف القولون المخمرة',
    biochemicalNote:
      'حمض دهني قصير السلسلة (SCFA)؛ يدخل الميتوكوندريا مباشرة بالانتشار ولا يحتاج إلى ناقل الكارنيتين، ويمر بدورة أكسدة بيتا واحدة فقط.',
  },
  {
    id: 'caproic',
    arabicName: 'حمض الكابرويك',
    englishName: 'Caproic acid',
    systematicName: 'Hexanoic acid',
    notation: 'C6:0',
    category: 'scfa_mcfa',
    categoryLabel: 'مشبع قصير السلسلة',
    carbons: 6,
    doubleBonds: [],
    sources: 'دهون الحليب، زيت جوز الهند',
    biochemicalNote:
      'ينتقل مباشرة إلى حشوة الميتوكوندريا دون الاعتماد على نظام نقل الكارنيتين، مما يجعله مصدر طاقة سريع للخلايا.',
  },
  {
    id: 'caprylic',
    arabicName: 'حمض الكابريليك',
    englishName: 'Caprylic acid',
    systematicName: 'Octanoic acid',
    notation: 'C8:0',
    category: 'scfa_mcfa',
    categoryLabel: 'مشبع متوسط السلسلة (MCT)',
    carbons: 8,
    doubleBonds: [],
    sources: 'زيت جوز الهند، زيت نواة النخيل، زيوت MCT',
    biochemicalNote:
      'أبرز الدهون ثلاثية الجليسريد متوسطة السلسلة (MCT)؛ يعبر أغشية الميتوكوندريا مباشرة وسريع التحول إلى طاقة أو أجسام كيتونية في الكبد.',
  },
  {
    id: 'capric',
    arabicName: 'حمض الكابريك',
    englishName: 'Capric acid',
    systematicName: 'Decanoic acid',
    notation: 'C10:0',
    category: 'scfa_mcfa',
    categoryLabel: 'مشبع متوسط السلسلة (MCT)',
    carbons: 10,
    doubleBonds: [],
    sources: 'زيت جوز الهند، حليب الماعز',
    biochemicalNote:
      'يدخل الميتوكوندريا بسهولة عبر التنشيط المباشر داخل الحشوة (Matrix) وينتج 5 وحدات أسيتيل CoA عبر 4 دورات أكسدة.',
  },
  {
    id: 'lauric',
    arabicName: 'حمض اللوريك',
    englishName: 'Lauric acid',
    systematicName: 'Dodecanoic acid',
    notation: 'C12:0',
    category: 'scfa_mcfa',
    categoryLabel: 'مشبع متوسط السلسلة',
    carbons: 12,
    doubleBonds: [],
    sources: 'زيت جوز الهند (~50%)، زيت النخيل',
    biochemicalNote:
      'يقع على الحد الفاصل بين السلاسل المتوسطة والطويلة؛ جزء منه ينتقل مباشرة وجزء يستخدم ناقل الكارنيتين.',
  },
  {
    id: 'myristic',
    arabicName: 'حمض الميريستيك',
    englishName: 'Myristic acid',
    systematicName: 'Tetradecanoic acid',
    notation: 'C14:0',
    category: 'lcfa_saturated',
    categoryLabel: 'مشبع طويل السلسلة',
    carbons: 14,
    doubleBonds: [],
    sources: 'جوزة الطيب، منتجات الألبان، زيت النخيل',
    biochemicalNote:
      'حمض مشبع طويل السلسلة يتطلب نظام نقل الكارنيتين (CPT-I / CPT-II) لعبور الغشاء الداخلي للميتوكوندريا.',
  },
  {
    id: 'palmitic',
    arabicName: 'حمض البالمتيك',
    englishName: 'Palmitic acid',
    systematicName: 'Hexadecanoic acid',
    notation: 'C16:0',
    category: 'lcfa_saturated',
    categoryLabel: 'مشبع طويل السلسلة',
    carbons: 16,
    doubleBonds: [],
    sources: 'زيت النخيل، اللحوم، الألبان، أكثر دهون الجسم شيوعاً',
    biochemicalNote:
      'الحمض الدهني المرجعي الأول في كتب الكيمياء الحيوية: 7 دورات أكسدة + 8 أسيتيل CoA - 2 تنشيط = 106 ATP (بالنظام الحديث) أو 129 ATP (بالكلاسيكي).',
  },
  {
    id: 'stearic',
    arabicName: 'حمض الستياريك',
    englishName: 'Stearic acid',
    systematicName: 'Octadecanoic acid',
    notation: 'C18:0',
    category: 'lcfa_saturated',
    categoryLabel: 'مشبع طويل السلسلة',
    carbons: 18,
    doubleBonds: [],
    sources: 'زبدة الكاكاو، الدهون الحيوانية، الشيا',
    biochemicalNote:
      'أكثر الأحماض المشبعة طويلة السلسلة غزارة بالطاقة في النظام الغذائي المعتاد؛ ينتج 9 جزيئات أسيتيل CoA.',
  },
  {
    id: 'arachidic',
    arabicName: 'حمض الأراكيديك',
    englishName: 'Arachidic acid',
    systematicName: 'Eicosanoic acid',
    notation: 'C20:0',
    category: 'lcfa_saturated',
    categoryLabel: 'مشبع طويل السلسلة',
    carbons: 20,
    doubleBonds: [],
    sources: 'زيت الفول السوداني، زيت الذرة',
    biochemicalNote:
      'سلسلة مشبعة من 20 ذرة كربون؛ تخضع لـ 9 دورات أكسدة بيتا ميتوكوندرية لتعطي 10 وحدات أسيتيل CoA.',
  },
  {
    id: 'palmitoleic',
    arabicName: 'حمض البالمتولييك',
    englishName: 'Palmitoleic acid',
    systematicName: 'cis-9-Hexadecenoic acid',
    notation: 'C16:1 (Δ9)',
    omegaNotation: 'ω-7',
    category: 'mufa',
    categoryLabel: 'أحادي عدم الإشباع',
    carbons: 16,
    doubleBonds: [{ position: 9, config: 'cis' }],
    sources: 'زيت المكاديميا، النبق البحري، الأنسجة الدهنية',
    biochemicalNote:
      'الرابطة المزدوجة في الموقع الفردي Δ9 تتطلب إنزيم Enoyl-CoA Isomerase لتعديلها، مما يوفر خطوة نازعة الهيدروجين فيفقد 1 FADH₂ مقارنة بالبالمتيك.',
  },
  {
    id: 'oleic',
    arabicName: 'حمض الأولييك',
    englishName: 'Oleic acid',
    systematicName: 'cis-9-Octadecenoic acid',
    notation: 'C18:1 (Δ9)',
    omegaNotation: 'ω-9',
    category: 'mufa',
    categoryLabel: 'أحادي عدم الإشباع',
    carbons: 18,
    doubleBonds: [{ position: 9, config: 'cis' }],
    sources: 'زيت الزيتون، الأفوكادو، اللوز',
    biochemicalNote:
      'المكون الرئيسي لزيت الزيتون؛ ينتج طاقة أقل بـ 1 FADH₂ فقط مقارنة بحمض الستياريك (C18:0) بسبب تدخل إنزيم Isomerase عند الرابطة Δ9.',
  },
  {
    id: 'elaidic',
    arabicName: 'حمض الإيلايديك (متحول)',
    englishName: 'Elaidic acid',
    systematicName: 'trans-9-Octadecenoic acid',
    notation: 'C18:1 (trans-Δ9)',
    omegaNotation: 'trans ω-9',
    category: 'mufa',
    categoryLabel: 'أحادي عدم الإشباع (متحول)',
    carbons: 18,
    doubleBonds: [{ position: 9, config: 'trans' }],
    sources: 'الزيوت المهدرجة جزئياً',
    biochemicalNote:
      'المتماكب المتحول (trans) لحمض الأولييك؛ عند وصول الأكسدة للموقع Δ9 تصبح الرابطة trans-Δ3 وتحتاج أيضاً إلى Isomerase لتحويلها إلى trans-Δ2، لذا يعطي نفس طاقة الأولييك رغم أضراره الأيضية.',
  },
  {
    id: 'linoleic',
    arabicName: 'حمض اللينولييك',
    englishName: 'Linoleic acid',
    systematicName: 'cis,cis-9,12-Octadecadienoic acid',
    notation: 'C18:2 (Δ9,12)',
    omegaNotation: 'ω-6',
    category: 'pufa',
    categoryLabel: 'متعدد عدم الإشباع (أوميغا-6)',
    carbons: 18,
    doubleBonds: [
      { position: 9, config: 'cis' },
      { position: 12, config: 'cis' },
    ],
    sources: 'زيت دوار الشمس، زيت الذرة، الجوز',
    biochemicalNote:
      'حمض دهني أساسي؛ الرابطة Δ9 (فردية) تفقد 1 FADH₂ عبر Isomerase، بينما الرابطة Δ12 (زوجية) تستهلك 1 NADPH عبر إنزيم 2,4-Dienoyl-CoA Reductase.',
  },
  {
    id: 'ala',
    arabicName: 'حمض ألفا-لينولينيك (ALA)',
    englishName: 'Alpha-Linolenic acid',
    systematicName: 'all-cis-9,12,15-Octadecatrienoic acid',
    notation: 'C18:3 (Δ9,12,15)',
    omegaNotation: 'ω-3',
    category: 'pufa',
    categoryLabel: 'متعدد عدم الإشباع (أوميغا-3)',
    carbons: 18,
    doubleBonds: [
      { position: 9, config: 'cis' },
      { position: 12, config: 'cis' },
      { position: 15, config: 'cis' },
    ],
    sources: 'بذور الكتان، بذور الشيا، الجوز',
    biochemicalNote:
      'يحتوي على رابطتين فرديتي الموضع (Δ9, Δ15: خسارة 2 FADH₂) ورابطة زوجية الموضع (Δ12: استهلاك 1 NADPH)، مما يخفض صافي ATP بمقدار 5.5 عن الستياريك.',
  },
  {
    id: 'arachidonic',
    arabicName: 'حمض الأراكيدونيك',
    englishName: 'Arachidonic acid',
    systematicName: 'all-cis-5,8,11,14-Eicosatetraenoic acid',
    notation: 'C20:4 (Δ5,8,11,14)',
    omegaNotation: 'ω-6',
    category: 'pufa',
    categoryLabel: 'متعدد عدم الإشباع (أوميغا-6)',
    carbons: 20,
    doubleBonds: [
      { position: 5, config: 'cis' },
      { position: 8, config: 'cis' },
      { position: 11, config: 'cis' },
      { position: 14, config: 'cis' },
    ],
    sources: 'اللحوم، البيض، الأغشية الخلوية',
    biochemicalNote:
      'أربع روابط مزدوجة (اثنتان فرديتان Δ5, Δ11 واثنتان زوجيتان Δ8, Δ14) تفرض خصم 2 FADH₂ و 2 NADPH أثناء الأكسدة.',
  },
  {
    id: 'epa',
    arabicName: 'حمض الإيكوسابنتاينويك (EPA)',
    englishName: 'Eicosapentaenoic acid',
    systematicName: 'all-cis-5,8,11,14,17-Eicosapentaenoic acid',
    notation: 'C20:5 (Δ5,8,11,14,17)',
    omegaNotation: 'ω-3',
    category: 'pufa',
    categoryLabel: 'متعدد عدم الإشباع (أوميغا-3)',
    carbons: 20,
    doubleBonds: [
      { position: 5, config: 'cis' },
      { position: 8, config: 'cis' },
      { position: 11, config: 'cis' },
      { position: 14, config: 'cis' },
      { position: 17, config: 'cis' },
    ],
    sources: 'الأسماك الدهنية (السلمون، السردين)، زيت السمك',
    biochemicalNote:
      '5 روابط مزدوجة (3 فردية + 2 زوجية) تجعل كفاءة الطاقة لكل ذرة كربون أقل من الحمض المشبع المقابل (C20:0) لكنه ذو قيمة حيوية وبنائية عالية.',
  },
  {
    id: 'dha',
    arabicName: 'حمض الدوكوساهكساينويك (DHA)',
    englishName: 'Docosahexaenoic acid',
    systematicName: 'all-cis-4,7,10,13,16,19-Docosahexaenoic acid',
    notation: 'C22:6 (Δ4,7,10,13,16,19)',
    omegaNotation: 'ω-3',
    category: 'pufa',
    categoryLabel: 'متعدد عدم الإشباع (أوميغا-3)',
    carbons: 22,
    doubleBonds: [
      { position: 4, config: 'cis' },
      { position: 7, config: 'cis' },
      { position: 10, config: 'cis' },
      { position: 13, config: 'cis' },
      { position: 16, config: 'cis' },
      { position: 19, config: 'cis' },
    ],
    sources: 'الأسماك البحرية، الطحالب، أنسجة الدماغ والشبكية',
    biochemicalNote:
      'يحتوي على 6 روابط مزدوجة (3 فردية + 3 زوجية) و22 ذرة كربون؛ يبدأ تكسيره فيزيولوجياً غالباً في البيروكسيسوم بسبب وجود الرابطة Δ4 وطول السلسلة.',
    usesPeroxisomePhysiologically: true,
  },
  {
    id: 'propionic',
    arabicName: 'حمض البروبيونيك',
    englishName: 'Propionic acid',
    systematicName: 'Propanoic acid',
    notation: 'C3:0',
    category: 'odd_chain',
    categoryLabel: 'فردي السلسلة قصير',
    carbons: 3,
    doubleBonds: [],
    sources: 'تخمير الألياف في الأمعاء، الأجبان المخمرة',
    biochemicalNote:
      'يتنشط مباشرة إلى Propionyl-CoA ثم يتحول إلى Succinyl-CoA (بتكلفة 1 ATP) ليدخل دورة كريبس حتى الأوكسالوأسيتات (يعوض مركبات الدورة).',
  },
  {
    id: 'pentadecanoic',
    arabicName: 'حمض البنتاديكانويك',
    englishName: 'Pentadecanoic acid',
    systematicName: 'Pentadecanoic acid',
    notation: 'C15:0',
    category: 'odd_chain',
    categoryLabel: 'مشبع فردي السلسلة',
    carbons: 15,
    doubleBonds: [],
    sources: 'منتجات الألبان كاملة الدسم، دهون المجترات',
    biochemicalNote:
      'ينتج 6 دورات أكسدة بيتا (6 أسيتيل CoA) بالإضافة إلى جزيء واحد Propionyl-CoA في النهاية يتحول إلى Succinyl-CoA في دورة كريبس.',
  },
  {
    id: 'heptadecanoic',
    arabicName: 'حمض الهبتاديكانويك (مارغاريك)',
    englishName: 'Heptadecanoic acid',
    systematicName: 'Heptadecanoic acid',
    notation: 'C17:0',
    category: 'odd_chain',
    categoryLabel: 'مشبع فردي السلسلة',
    carbons: 17,
    doubleBonds: [],
    sources: 'دهون الحليب والألبان، بعض الأسماك',
    biochemicalNote:
      'يمر بـ 7 دورات أكسدة بيتا منتجاً 7 أسيتيل CoA + 1 Propionyl-CoA؛ يعد من المؤشرات الحيوية لاستهلاك دهون الألبان.',
  },
  {
    id: 'behenic',
    arabicName: 'حمض البيهينيك',
    englishName: 'Behenic acid',
    systematicName: 'Docosanoic acid',
    notation: 'C22:0',
    category: 'vlcfa',
    categoryLabel: 'طويل السلسلة جداً (VLCFA)',
    carbons: 22,
    doubleBonds: [],
    sources: 'زيت المورينغا (البان)، الفول السوداني',
    biochemicalNote:
      'بما أنه يمتلك 22 ذرة كربون، تبدأ أكسدته أولياً داخل البيروكسيسوم بتقصيره إلى سلسلة متوسطة، وخلال دورات البيروكسيسوم لا يُستفاد من FADH₂ لإنتاج ATP بل يتحول لطاقة حرارية.',
    usesPeroxisomePhysiologically: true,
  },
  {
    id: 'lignoceric',
    arabicName: 'حمض الليغنوسيريك',
    englishName: 'Lignoceric acid',
    systematicName: 'Tetracosanoic acid',
    notation: 'C24:0',
    category: 'vlcfa',
    categoryLabel: 'طويل السلسلة جداً (VLCFA)',
    carbons: 24,
    doubleBonds: [],
    sources: 'غلاف المايلين العصبي (الدهون السفينغولية)، البقوليات',
    biochemicalNote:
      'أطول الأحماض الشائعة في الجهاز العصبي؛ يبدأ تقصيره في البيروكسيسوم (8 دورات حتى C8:0) ثم يُستكمل في الميتوكوندريا، ما يسبب فقداً حرارياً يعادل 12 ATP بالنظام الحديث.',
    usesPeroxisomePhysiologically: true,
  },
];

export interface CalculateOptions {
  carbons: number;
  doubleBonds: DoubleBond[];
  poConvention: POConvention;
  includePeroxisomalLoss?: boolean;
}

export function calculateFattyAcidATP(options: CalculateOptions): ATPBreakdown {
  const { carbons, doubleBonds, poConvention, includePeroxisomalLoss = false } = options;

  const nadhFactor = poConvention === 'modern' ? 2.5 : 3;
  const fadhFactor = poConvention === 'modern' ? 1.5 : 2;
  const gtpFactor = 1;

  const isOddChain = carbons % 2 !== 0;
  const doubleBondCount = doubleBonds.length;

  let oddPositionDoubleBonds = 0;
  let evenPositionDoubleBonds = 0;

  for (const db of doubleBonds) {
    if (db.position % 2 !== 0) {
      oddPositionDoubleBonds += 1;
    } else {
      evenPositionDoubleBonds += 1;
    }
  }

  // Cycles & Cleavage Products
  const betaCycles = isOddChain
    ? Math.max(0, (carbons - 3) / 2)
    : Math.max(0, carbons / 2 - 1);

  const acetylCoACount = isOddChain ? (carbons - 3) / 2 : carbons / 2;
  const propionylCoACount = isOddChain ? 1 : 0;

  // Carnitine shuttle is required for long chains (>= 14 carbons)
  const requiresCarnitine = carbons >= 14;

  // Peroxisomal pre-oxidation for VLCFA (C >= 22) down to Octanoyl-CoA (C8)
  const peroxisomalCycles =
    includePeroxisomalLoss && carbons >= 22
      ? Math.min(betaCycles, Math.floor((carbons - 8) / 2))
      : 0;
  const mitochondrialCycles = betaCycles - peroxisomalCycles;

  // Activation: Fatty acid + CoA + ATP -> Acyl-CoA + AMP + PPi (-2 high energy phosphate bonds)
  const activationCostATP = 2;

  // Beta-oxidation raw yields before unsaturation / peroxisome corrections
  const betaOxidationFADH2Raw = betaCycles;
  const betaOxidationNADH = betaCycles;

  // Unsaturation penalties:
  // Odd-numbered double bond (e.g. Δ9) -> Enoyl-CoA isomerase skips Acyl-CoA dehydrogenase -> -1 FADH2
  // Even-numbered double bond (e.g. Δ12) -> 2,4-Dienoyl-CoA reductase consumes 1 NADPH (= 1 NADH cost)
  // Note: If a double bond sits inside a peroxisomal cycle, FADH2 wasn't coupled anyway;
  // for clean educational consistency we avoid double-counting FADH2 loss in peroxisomal cycles.
  const isomeraseFADH2Loss = oddPositionDoubleBonds;
  const reductaseNADPHCost = evenPositionDoubleBonds;

  // Peroxisomal loss: Acyl-CoA oxidase transfers electrons to O2 -> H2O2 (no FADH2 ATP)
  // Guard against subtracting more FADH2 than remaining after isomerase
  const effectiveBetaFADH2BeforePeroxisome = Math.max(
    0,
    betaOxidationFADH2Raw - isomeraseFADH2Loss
  );
  const peroxisomeFADH2Loss = Math.min(peroxisomalCycles, effectiveBetaFADH2BeforePeroxisome);

  // Citric Acid Cycle (TCA) for Acetyl-CoA units: 3 NADH + 1 FADH2 + 1 GTP per Acetyl-CoA
  const tcaNADH = acetylCoACount * 3;
  const tcaFADH2 = acetylCoACount * 1;
  const tcaGTP = acetylCoACount * 1;

  // Odd-chain Propionyl-CoA -> Methylmalonyl-CoA (-1 ATP) -> Succinyl-CoA -> OAA (+1 GTP, +1 FADH2, +1 NADH)
  const propionylCarboxylaseCostATP = propionylCoACount * 1;
  const propionylGTP = propionylCoACount * 1;
  const propionylFADH2 = propionylCoACount * 1;
  const propionylNADH = propionylCoACount * 1;

  // Totals
  const totalNADH =
    betaOxidationNADH + tcaNADH + propionylNADH - reductaseNADPHCost;
  const totalFADH2 =
    betaOxidationFADH2Raw -
    isomeraseFADH2Loss -
    peroxisomeFADH2Loss +
    tcaFADH2 +
    propionylFADH2;
  const totalGTP = tcaGTP + propionylGTP;

  const grossATP =
    totalNADH * nadhFactor + totalFADH2 * fadhFactor + totalGTP * gtpFactor;

  const netATP = grossATP - activationCostATP - propionylCarboxylaseCostATP;

  const atpPerCarbon = carbons > 0 ? netATP / carbons : 0;

  // Exact molecular weight of fatty acid: Cn H(2n-2d) O2
  const molarMass = 14.027 * carbons + 31.998 - 2.016 * doubleBondCount;
  const molesATPPer100g = molarMass > 0 ? (100 / molarMass) * netATP : 0;

  return {
    poConvention,
    nadhFactor,
    fadhFactor,
    gtpFactor,
    carbons,
    isOddChain,
    doubleBondCount,
    oddPositionDoubleBonds,
    evenPositionDoubleBonds,
    betaCycles,
    acetylCoACount,
    propionylCoACount,
    requiresCarnitine,
    peroxisomalCycles,
    mitochondrialCycles,
    activationCostATP,
    betaOxidationFADH2Raw,
    betaOxidationNADH,
    isomeraseFADH2Loss,
    reductaseNADPHCost,
    peroxisomeFADH2Loss,
    tcaNADH,
    tcaFADH2,
    tcaGTP,
    propionylCarboxylaseCostATP,
    propionylGTP,
    propionylFADH2,
    propionylNADH,
    totalNADH,
    totalFADH2,
    totalGTP,
    grossATP,
    netATP,
    atpPerCarbon,
    molarMass,
    molesATPPer100g,
  };
}

export function calculateBetaOxidationATP(
  carbons: number,
  doubleBonds: DoubleBond[] = [],
  poConvention: POConvention = 'modern',
  includePeroxisomalLoss = false
): ATPBreakdown {
  return calculateFattyAcidATP({
    carbons,
    doubleBonds,
    poConvention,
    includePeroxisomalLoss,
  });
}

export function formatATP(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1);
}
