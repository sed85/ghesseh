import { withBasePath } from '@/lib/serverConfig';
import type {
  AuditLogEntry,
  BankSettings,
  CategoryInfo,
  DiscountCode,
  Episode,
  ListeningProgressItem,
  Order,
  Product,
  UserProfile,
  UserSession,
} from '@/types/domain';

export const PRODUCT_CATEGORIES: CategoryInfo[] = [
  {
    id: 'stories',
    title: 'قصه‌های صوتی کودکانه',
    subtitle: '۱۰ داستان مستقل تربیتی با پوستر اختصاصی و بخش سخنی با والدین',
    badge: 'هر قصه ۵۰٬۰۰۰ تومان',
  },
  {
    id: 'bundle',
    title: 'بسته کامل و کتاب PDF',
    subtitle: 'هر ۱۰ قصه + ۱۰ فایل والدین + فایل متنی کامل با صرفه‌جویی ویژه',
    badge: '۱۰۰٬۰۰۰ تومان به‌جای ۵۰۰٬۰۰۰ تومان',
  },
  {
    id: 'courses',
    title: 'دوره‌های آموزشی والدین',
    subtitle: 'آموزش اصول و تکنیک‌های قصه‌گویی اثرگذار برای والدین و مربیان',
    badge: 'رایگان',
  },
];

export const EDUCATIONAL_TOPICS: string[] = [
  'مسئولیت‌پذیری و انتخاب',
  'عزت نفس و شجاعت',
  'امانت‌داری و راست‌گویی',
  'رفتار نیک و کنترل خشم',
  'آموزش قصه‌گویی',
];

const SINGLE_STORY_DEFINITIONS: {
  id: string;
  slug: string;
  sortOrder: number;
  title: string;
  subtitle: string;
  topic: string;
  goal: string;
  poster: string;
  kidsCardColor: 'turquoise' | 'peach' | 'lemon';
  storyDurationSec: number;
  storySizeMb: string;
  parentTitle: string;
  parentDurationSec: number;
  parentAudioUrl?: string;
  parentSizeMb?: string;
  melodySeed: number;
}[] = [
  {
    id: 'prod-story-robots',
    slug: 'story-robots',
    sortOrder: 1,
    title: 'قصه روبات‌ها و انتخاب',
    subtitle: 'هدف تربیتی: شناخت تأثیر انتخاب‌ها در زندگی روزمره کودک',
    topic: 'مسئولیت‌پذیری و انتخاب',
    goal: 'آموزش تفکر پیش از تصمیم‌گیری و پذیرش نتیجه انتخاب‌ها در قالب داستانی پرکشش.',
    poster: '/media/posters/poster-robots.jpg',
    kidsCardColor: 'turquoise',
    storyDurationSec: 559,
    storySizeMb: '۲۱٫۸',
    parentTitle: 'سخنی با والدین و سوالات: روبات‌ها و انتخاب',
    parentDurationSec: 118,
    parentAudioUrl: '/media/parent-robots.mp3',
    melodySeed: 0,
  },
  {
    id: 'prod-story-shita',
    slug: 'story-shita',
    sortOrder: 2,
    title: 'قصه شیتا',
    subtitle: 'هدف تربیتی: تقویت عزت نفس و داشتن آرزوهای بزرگ',
    topic: 'عزت نفس و شجاعت',
    goal: 'تقویت باور به توانایی‌های درونی و شجاعت در مسیر رویاهای ارزشمند کودک.',
    poster: '/media/posters/poster-shita.jpg',
    kidsCardColor: 'peach',
    storyDurationSec: 726,
    storySizeMb: '۲۸٫۲',
    parentTitle: 'سخنی با والدین و سوالات: قصه شیتا',
    parentDurationSec: 108,
    parentAudioUrl: '/media/parent-shita.mp3',
    melodySeed: 1,
  },
  {
    id: 'prod-story-alibaba',
    slug: 'story-alibaba',
    sortOrder: 3,
    title: 'قصه علی‌بابا',
    subtitle: 'هدف تربیتی: امانت‌داری و پاک‌دستی در برخورد با مال دیگران',
    topic: 'امانت‌داری و راست‌گویی',
    goal: 'پرورش صداقت، حلال‌طلبی و امانت‌داری از طریق قصه‌ای ماجراجویانه و شیرین.',
    poster: '/media/posters/poster-alibaba.jpg',
    kidsCardColor: 'lemon',
    storyDurationSec: 898,
    storySizeMb: '۳۴٫۷',
    parentTitle: 'سخنی با والدین و سوالات: علی‌بابا',
    parentDurationSec: 136,
    parentAudioUrl: '/media/parent-alibaba.mp3',
    melodySeed: 2,
  },
  {
    id: 'prod-story-tintili',
    slug: 'story-tintili',
    sortOrder: 4,
    title: 'قصه تین‌تیلی',
    subtitle: 'هدف تربیتی: دوری از تنبلی و تمرین مسئولیت‌پذیری',
    topic: 'مسئولیت‌پذیری و انتخاب',
    goal: 'ترغیب کودک به نظم، کوشش و انجام وظایف شخصی بدون بهانه‌تراشی.',
    poster: '/media/posters/poster-tintili.jpg',
    kidsCardColor: 'turquoise',
    storyDurationSec: 855,
    storySizeMb: '۳۳٫۱',
    parentTitle: 'سخنی با والدین و سوالات: تین‌تیلی',
    parentDurationSec: 133,
    parentAudioUrl: '/media/parent-tintili.mp3',
    melodySeed: 0,
  },
  {
    id: 'prod-story-arash',
    slug: 'story-arash',
    sortOrder: 5,
    title: 'قصه آرش کمانگیر',
    subtitle: 'هدف تربیتی: دلاوری، امید و روحیه ایثار برای دیگران',
    topic: 'عزت نفس و شجاعت',
    goal: 'آشنایی کودکان با اسطوره ایرانی دلاوری، امیدبخشی و فداکاری در لحظات سخت.',
    poster: '/media/posters/poster-arash.jpg',
    kidsCardColor: 'peach',
    storyDurationSec: 661,
    storySizeMb: '۲۵٫۷',
    parentTitle: 'سخنی با والدین و سوالات: آرش کمانگیر',
    parentDurationSec: 127,
    parentAudioUrl: '/media/parent-arash.mp3',
    melodySeed: 1,
  },
  {
    id: 'prod-story-fili',
    slug: 'story-fili',
    sortOrder: 6,
    title: 'قصه فیلی راست می‌گوید',
    subtitle: 'هدف تربیتی: راست‌گویی، شجاعت اخلاقی و حق‌طلبی',
    topic: 'امانت‌داری و راست‌گویی',
    goal: 'تقویت ارزش حقیقت‌گویی حتی در شرایط دشوار و دفاع از حق دوستان.',
    poster: '/media/posters/poster-fili.jpg',
    kidsCardColor: 'lemon',
    storyDurationSec: 588,
    storySizeMb: '۲۲٫۹',
    parentTitle: 'سخنی با والدین و سوالات: فیلی راست می‌گوید',
    parentDurationSec: 135,
    parentAudioUrl: '/media/parent-fili.mp3',
    melodySeed: 2,
  },
  {
    id: 'prod-story-abrak',
    slug: 'story-abrak',
    sortOrder: 7,
    title: 'قصه ابرک قلدر',
    subtitle: 'هدف تربیتی: کنترل خشم و اصلاح رفتارهای پرخاشگرانه',
    topic: 'رفتار نیک و کنترل خشم',
    goal: 'کمک به کودک برای شناخت احساس خشم، پرهیز از قلدری و انتخاب مهربانی.',
    poster: '/media/posters/poster-abrak.jpg',
    kidsCardColor: 'turquoise',
    storyDurationSec: 637,
    storySizeMb: '۲۴٫۸',
    parentTitle: 'سخنی با والدین و سوالات: ابرک قلدر',
    parentDurationSec: 143,
    parentSizeMb: '۱۵٫۲',
    melodySeed: 0,
  },
  {
    id: 'prod-story-brothers',
    slug: 'story-brothers',
    sortOrder: 8,
    title: 'قصه سه برادر و غول',
    subtitle: 'هدف تربیتی: کسب علم، دانش‌آموزی و تدبیر در امور',
    topic: 'رفتار نیک و کنترل خشم',
    goal: 'نشان دادن قدرت دانایی، مشورت و تدبیر در حل مشکلات بزرگ زندگی.',
    poster: '/media/posters/poster-brothers.jpg',
    kidsCardColor: 'peach',
    storyDurationSec: 728,
    storySizeMb: '۲۸٫۲',
    parentTitle: 'سخنی با والدین و سوالات: سه برادر و غول',
    parentDurationSec: 174,
    parentAudioUrl: '/media/parent-brothers.mp3',
    melodySeed: 1,
  },
  {
    id: 'prod-story-mother',
    slug: 'story-mother-and-bottles',
    sortOrder: 9,
    title: 'قصه مادر و راز بطری‌ها',
    subtitle: 'هدف تربیتی: اصلاح رفتارهای ناپسند و دوری از ناسزا',
    topic: 'رفتار نیک و کنترل خشم',
    goal: 'آموزش ادب گفتار و نشان دادن تأثیر حرف‌های خوب و بد بر دل دیگران.',
    poster: '/media/posters/poster-mother.jpg',
    kidsCardColor: 'lemon',
    storyDurationSec: 494,
    storySizeMb: '۱۹٫۳',
    parentTitle: 'سخنی با والدین و سوالات: مادر و راز بطری‌ها',
    parentDurationSec: 127,
    parentAudioUrl: '/media/parent-mother.mp3',
    melodySeed: 2,
  },
  {
    id: 'prod-story-king',
    slug: 'story-king-and-wise-vizier',
    sortOrder: 10,
    title: 'قصه پادشاه و وزیر دانا',
    subtitle: 'هدف تربیتی: شایسته‌سالاری و دوری از بی‌هدفی',
    topic: 'مسئولیت‌پذیری و انتخاب',
    goal: 'پرورش روحیه هدفمندی، کوشش و قدرشناسی نسبت به انسان‌های دانا و کوشا.',
    poster: '/media/posters/poster-king.svg',
    kidsCardColor: 'turquoise',
    storyDurationSec: 544,
    storySizeMb: '۲۱٫۲',
    parentTitle: 'سخنی با والدین و سوالات: پادشاه و وزیر دانا',
    parentDurationSec: 130,
    parentAudioUrl: '/media/parent-king.mp3',
    melodySeed: 0,
  },
];

const SINGLE_STORY_PRODUCTS: Product[] = SINGLE_STORY_DEFINITIONS.map((def) => {
  const storyEpId = def.id.replace('prod-', 'ep-');
  const parentEpId = def.id.replace('prod-story-', 'ep-parent-');
  const episodes: Episode[] = [
    {
      id: storyEpId,
      productId: def.id,
      title: `${def.title} (فایل کامل داستان)`,
      sortOrder: 1,
      durationSec: def.storyDurationSec,
      isPreview: true,
      summary: def.subtitle,
      narrator: 'طه رئیسیان (آقای قصه‌گو)',
      melodySeed: def.melodySeed,
      mediaNote: `فایل صوتی اصلی قصه (${def.storySizeMb} مگابایت) در حال انتقال به سرور آنلاین است.`,
    },
    {
      id: parentEpId,
      productId: def.id,
      title: def.parentTitle,
      sortOrder: 2,
      durationSec: def.parentDurationSec,
      isPreview: true,
      summary: 'راهنمای گفت‌وگوی والدین و پرسش‌های تربیتی پس از شنیدن قصه.',
      narrator: 'طه رئیسیان (آقای قصه‌گو)',
      melodySeed: (def.melodySeed + 1) % 3,
      ...(def.parentAudioUrl
        ? { audioUrl: def.parentAudioUrl }
        : {
            mediaNote: `فایل صوتی (${def.parentSizeMb} مگابایت) در مرحله بعد روی سرور آنلاین قرار می‌گیرد.`,
          }),
    },
  ];

  return {
    id: def.id,
    slug: def.slug,
    type: 'single_audio',
    category: 'stories',
    topic: def.topic,
    title: def.title,
    subtitle: def.subtitle,
    summary: `${def.goal} همراه با فایل «سخنی با والدین و سوالات قصه».`,
    description: `${def.goal} این اثر با روایت طه رئیسیان (آقای قصه‌گو • @rahaakids) منتشر شده و شامل فایل اصلی قصه به همراه فایل تحلیلی «سخنی با والدین» است. پخش صرفاً به‌صورت آنلاین روی سایت و اپ انجام می‌شود و امکان دانلود وجود ندارد.`,
    coverUrl: def.poster,
    galleryUrls: [
      def.poster,
      '/media/cover-ten-stories.jpg',
      '/media/posters/poster-course.svg',
      '/images/cover-lantern.png',
    ],
    ageFrom: 4,
    ageTo: 10,
    priceRial: 500_000, // 50,000 Toman
    isFree: false,
    status: 'published',
    sortOrder: def.sortOrder,
    tags: [def.topic, 'قصه صوتی', 'سخنی با والدین', 'آقای قصه‌گو'],
    kidsCardColor: def.kidsCardColor,
    episodes,
  };
});

const BUNDLE_EPISODES: Episode[] = SINGLE_STORY_DEFINITIONS.flatMap((def, idx) => {
  const baseOrder = idx * 2 + 1;
  return [
    {
      id: `ep-bundle-story-${idx + 1}`,
      productId: 'prod-ten-stories',
      title: def.title,
      sortOrder: baseOrder,
      durationSec: def.storyDurationSec,
      isPreview: idx === 0,
      summary: def.subtitle,
      narrator: 'طه رئیسیان (آقای قصه‌گو)',
      melodySeed: def.melodySeed,
      mediaNote: `فایل صوتی اصلی قصه (${def.storySizeMb} مگابایت) در مرحله بعد روی سرور آنلاین قرار می‌گیرد.`,
    },
    {
      id: `ep-bundle-parent-${idx + 1}`,
      productId: 'prod-ten-stories',
      title: def.parentTitle,
      sortOrder: baseOrder + 1,
      durationSec: def.parentDurationSec,
      isPreview: idx === 0,
      summary: 'تحلیل و پرسش‌های گفت‌وگو با کودک.',
      narrator: 'طه رئیسیان (آقای قصه‌گو)',
      melodySeed: (def.melodySeed + 1) % 3,
      ...(def.parentAudioUrl
        ? { audioUrl: def.parentAudioUrl }
        : {
            mediaNote: `فایل صوتی (${def.parentSizeMb} مگابایت) در مرحله بعد روی سرور آنلاین قرار می‌گیرد.`,
          }),
    },
  ];
});

const BUNDLE_PRODUCT: Product = {
  id: 'prod-ten-stories',
  slug: 'ten-stories-around-the-world',
  type: 'bundle',
  category: 'bundle',
  topic: 'مسئولیت‌پذیری و انتخاب',
  title: 'بسته کامل ده قصه از گوشه گوشه دنیا + کتاب PDF',
  subtitle: 'شامل هر ۱۰ قصه صوتی + ۱۰ فایل سخنی با والدین + کتاب متنی مصور PDF',
  summary:
    'با تهیه بسته کامل، دسترسی هر ۱۰ قصه صوتی جداگانه و فایل کتاب PDF را با ۸۰٪ صرفه‌جویی به‌صورت یکجا دریافت کنید.',
  description:
    'بسته کامل «ده قصه از گوشه گوشه دنیا» اثر طه رئیسیان (آقای قصه‌گو • @rahaakids) جامع‌ترین پک قصه‌گویی تربیتی است که تمام ۱۰ قصه مستقل، ۱۰ فایل «سخنی با والدین و سوالات مرتبط» و نسخه متنی PDF کتاب ده قصه را در بر می‌گیرد. با خرید این بسته، تمام ۱۰ قصه تکی در کتابخانه و فضای کودک شما همزمان فعال می‌شوند.',
  coverUrl: '/media/cover-ten-stories.jpg',
  teaserVideoUrl: '/media/teaser-ten-stories.mp4',
  galleryUrls: [
    '/media/cover-ten-stories.jpg',
    '/media/posters/poster-shita.jpg',
    '/media/posters/poster-robots.jpg',
    '/media/posters/poster-arash.jpg',
  ],
  ageFrom: 4,
  ageTo: 10,
  priceRial: 1_000_000, // 100,000 Toman
  compareAtPriceRial: 5_000_000, // 500,000 Toman (10 x 50,000 Toman)
  isFree: false,
  status: 'published',
  sortOrder: 11,
  tags: ['بسته کامل', 'ده قصه', 'کتاب PDF', 'پیشنهاد اقتصادی'],
  kidsCardColor: 'turquoise',
  bundleIncludesIds: SINGLE_STORY_PRODUCTS.map((p) => p.id),
  episodes: BUNDLE_EPISODES,
};

const COURSE_PRODUCT: Product = {
  id: 'prod-storytelling-course',
  slug: 'why-and-how-storytelling-course',
  type: 'course',
  category: 'courses',
  topic: 'آموزش قصه‌گویی',
  title: 'دوره رایگان آموزش قصه‌گویی (چرا و چگونه قصه بگوییم؟)',
  subtitle: '۷ بخش آموزشی رایگان برای والدین و مربیان — مدرس: طه رئیسیان',
  summary:
    'چرا قصه‌گویی مهم است و چگونه با لحن، ریتم و تخیل درست برای کودکان قصه‌گویی اثرگذار داشته باشیم.',
  description:
    'این دوره آموزشی با تدریس طه رئیسیان (آقای قصه‌گو) به‌صورت رایگان توسط مدیریت برای خانواده‌ها و مربیان منتشر شده است. در ۷ بخش صوتی، اصول کلیدی انتخاب قصه، لحن روایت، زمان مناسب قصه‌گویی و نقش قصه در تربیت غیرمستقیم آموزش داده می‌شود.',
  coverUrl: '/media/posters/poster-course.svg',
  galleryUrls: [
    '/media/posters/poster-course.svg',
    '/media/cover-ten-stories.jpg',
    '/media/posters/poster-mother.jpg',
    '/media/posters/poster-brothers.jpg',
  ],
  ageFrom: 3,
  ageTo: 12,
  priceRial: 0,
  isFree: true,
  status: 'published',
  sortOrder: 12,
  tags: ['دوره آموزشی', 'آموزش قصه‌گویی', 'رایگان', 'والدین و مربیان'],
  kidsCardColor: 'peach',
  episodes: [
    {
      id: 'ep-course-1',
      productId: 'prod-storytelling-course',
      title: 'چرا قصه‌گویی، چگونه قصه‌گویی؟ — بخش ۱',
      sortOrder: 1,
      durationSec: 379,
      isPreview: true,
      summary: 'مقدمه دوره و اهمیت قصه‌گویی در رشد عاطفی و شناختی کودک.',
      narrator: 'طه رئیسیان',
      melodySeed: 0,
      audioUrl: '/media/course-1.mp3',
    },
    {
      id: 'ep-course-2',
      productId: 'prod-storytelling-course',
      title: 'چرا قصه‌گویی، چگونه قصه‌گویی؟ — بخش ۲',
      sortOrder: 2,
      durationSec: 307,
      isPreview: true,
      summary: 'اصول برقراری ارتباط گرم با کودک هنگام روایت داستان.',
      narrator: 'طه رئیسیان',
      melodySeed: 1,
      audioUrl: '/media/course-2.mp3',
    },
    {
      id: 'ep-course-3',
      productId: 'prod-storytelling-course',
      title: 'چرا قصه‌گویی، چگونه قصه‌گویی؟ — بخش ۳',
      sortOrder: 3,
      durationSec: 328,
      isPreview: true,
      summary: 'چگونگی فضاسازی، ریتم صدا و درگیر کردن تخیل شنونده.',
      narrator: 'طه رئیسیان',
      melodySeed: 2,
      audioUrl: '/media/course-3.mp3',
    },
    {
      id: 'ep-course-4',
      productId: 'prod-storytelling-course',
      title: 'چرا قصه‌گویی، چگونه قصه‌گویی؟ — بخش ۴',
      sortOrder: 4,
      durationSec: 297,
      isPreview: true,
      summary: 'انتخاب قصه متناسب با سن و نیاز تربیتی کودک.',
      narrator: 'طه رئیسیان',
      melodySeed: 0,
      audioUrl: '/media/course-4.mp3',
    },
    {
      id: 'ep-course-5',
      productId: 'prod-storytelling-course',
      title: 'چرا قصه‌گویی، چگونه قصه‌گویی؟ — بخش ۵',
      sortOrder: 5,
      durationSec: 246,
      isPreview: true,
      summary: 'پرسش‌گری و گفت‌وگوی سازنده پس از پایان داستان.',
      narrator: 'طه رئیسیان',
      melodySeed: 1,
      audioUrl: '/media/course-5.mp3',
    },
    {
      id: 'ep-course-6',
      productId: 'prod-storytelling-course',
      title: 'چرا قصه‌گویی، چگونه قصه‌گویی؟ — بخش ۶',
      sortOrder: 6,
      durationSec: 274,
      isPreview: true,
      summary: 'جمع‌بندی تکنیک‌های کاربردی قصه‌گویی روزانه در خانه.',
      narrator: 'طه رئیسیان',
      melodySeed: 2,
      audioUrl: '/media/course-6.mp3',
    },
    {
      id: 'ep-course-7',
      productId: 'prod-storytelling-course',
      title: 'نکات مهم و کاربردی: چگونه قصه بگویم؟',
      sortOrder: 7,
      durationSec: 340,
      isPreview: true,
      summary: 'جمع‌بندی نهایی و نکات اجرایی برای والدین قصه‌گو.',
      narrator: 'طه رئیسیان',
      melodySeed: 0,
      mediaNote: 'فایل صوتی ۱۳٫۴ مگابایتی در مرحله بعد روی سرور آنلاین قرار می‌گیرد.',
    },
  ],
};

export const MOCK_PRODUCTS: Product[] = ([
  ...SINGLE_STORY_PRODUCTS,
  BUNDLE_PRODUCT,
  COURSE_PRODUCT,
] as Product[]).map((p) => ({
  ...p,
  coverUrl: withBasePath(p.coverUrl),
  teaserVideoUrl: p.teaserVideoUrl ? withBasePath(p.teaserVideoUrl) : undefined,
  galleryUrls: p.galleryUrls.map(withBasePath),
  episodes: p.episodes.map((ep) => ({
    ...ep,
    audioUrl: ep.audioUrl ? withBasePath(ep.audioUrl) : undefined,
  })),
}));

export const MOCK_FUTURE_TEASERS = [
  {
    id: 'future-course-1',
    title: 'بسته‌های تخصصی موضوعی رهاکیدز',
    subtitle: 'مجموعه‌های جدید قصه‌گویی درباره شجاعت، دوستی، کنترل خشم و مهارت‌های زندگی',
    badge: 'به‌زودی',
    coverUrl: withBasePath('/media/posters/poster-fili.jpg'),
  },
  {
    id: 'future-book-1',
    title: 'دوره پیشرفته قصه‌گویی و بازی‌های تربیتی والدین',
    subtitle: 'کارگاه‌های تکمیلی ارتباط مؤثر با کودک همراه با قصه و بازی',
    badge: 'به‌زودی',
    coverUrl: withBasePath('/media/posters/poster-course.svg'),
  },
];

export const INITIAL_USER: UserProfile = {
  id: 'user-parent-1',
  mobile: '09123456789',
  name: 'مریم رضایی',
  role: 'user',
  maxDevices: 2,
  childProfiles: [
    {
      id: 'child-1',
      name: 'کیان',
      birthYear: 1398,
      age: 7,
      avatarEmoji: '🦊',
      favoriteColor: '#1F5C4A',
    },
    {
      id: 'child-2',
      name: 'آوا',
      birthYear: 1401,
      age: 4,
      avatarEmoji: '🐑',
      favoriteColor: '#E8A33D',
    },
  ],
};

export const INITIAL_SESSIONS: UserSession[] = [
  {
    id: 'sess-1',
    deviceLabel: 'گوشی شخصی (iPhone 15)',
    browser: 'Safari iOS PWA',
    ip: '5.120.48.19',
    lastSeenAt: '2026-12-05T11:55:00Z',
    isCurrent: true,
  },
  {
    id: 'sess-2',
    deviceLabel: 'تبلت اتاق کودک (Galaxy Tab)',
    browser: 'Chrome Android',
    ip: '5.120.48.22',
    lastSeenAt: '2026-12-04T19:30:00Z',
    isCurrent: false,
  },
];

export const INITIAL_OWNED_PRODUCT_IDS: string[] = [];

export const INITIAL_PROGRESS: Record<string, ListeningProgressItem> = {
  'ep-course-1': {
    episodeId: 'ep-course-1',
    productId: 'prod-storytelling-course',
    positionSec: 120,
    listenedSec: 120,
    completed: false,
    updatedAt: '2026-12-06T12:15:00Z',
  },
};

export const INITIAL_ORDERS: Order[] = ([
  {
    id: 'ord-1042',
    code: 'QS-1042',
    userId: 'user-parent-1',
    userName: 'مریم رضایی',
    userMobile: '09123456789',
    productId: 'prod-story-robots',
    productTitle: 'قصه روبات‌ها و انتخاب',
    productCover: '/media/posters/poster-robots.jpg',
    subtotalRial: 500_000,
    discountAmountRial: 0,
    totalRial: 500_000,
    status: 'pending_payment',
    source: 'app',
    expiresAt: '2026-12-09T10:00:00Z',
    createdAt: '2026-12-07T10:00:00Z',
    events: [
      {
        id: 'ev-1',
        actorName: 'مریم رضایی',
        actorRole: 'user',
        fromStatus: null,
        toStatus: 'pending_payment',
        note: 'ثبت سفارش قصه تکی از فروشگاه',
        createdAt: '2026-12-07T10:00:00Z',
      },
    ],
  },
  {
    id: 'ord-1039',
    code: 'QS-1039',
    userId: 'user-parent-2',
    userName: 'سارا محمدی',
    userMobile: '09128884411',
    productId: 'prod-ten-stories',
    productTitle: 'بسته کامل ده قصه از گوشه گوشه دنیا + کتاب PDF',
    productCover: '/media/cover-ten-stories.jpg',
    subtotalRial: 1_000_000,
    discountAmountRial: 200_000,
    totalRial: 800_000,
    discountCode: 'GHESSEH20',
    status: 'pending_review',
    source: 'app',
    expiresAt: '2026-12-08T18:00:00Z',
    createdAt: '2026-12-07T07:20:00Z',
    receipt: {
      id: 'rcpt-1',
      imageUrl: '/media/cover-ten-stories.jpg',
      fileName: 'receipt-mellat-8941.jpg',
      imageHash: 'sha256:9f84b2...c10e',
      isDuplicateHash: false,
      cardLast4: '7412',
      paidAtLabel: '۱۰:۴۵ صبح',
      bankRef: '481920441',
      submittedAt: '2026-12-07T07:25:00Z',
    },
    events: [
      {
        id: 'ev-2',
        actorName: 'سارا محمدی',
        actorRole: 'user',
        fromStatus: null,
        toStatus: 'pending_payment',
        note: 'ثبت سفارش با کد تخفیف GHESSEH20',
        createdAt: '2026-12-07T07:20:00Z',
      },
      {
        id: 'ev-3',
        actorName: 'سارا محمدی',
        actorRole: 'user',
        fromStatus: 'pending_payment',
        toStatus: 'pending_review',
        note: 'بارگذاری تصویر فیش واریزی (چهار رقم کارت: ۷۴۱۲)',
        createdAt: '2026-12-07T07:25:00Z',
      },
    ],
  },
  {
    id: 'ord-1038',
    code: 'QS-1038',
    userId: 'user-parent-3',
    userName: 'علیرضا حسینی',
    userMobile: '09127773322',
    productId: 'prod-story-shita',
    productTitle: 'قصه شیتا',
    productCover: '/media/posters/poster-shita.jpg',
    subtotalRial: 500_000,
    discountAmountRial: 0,
    totalRial: 500_000,
    status: 'approved',
    source: 'messenger',
    expiresAt: '2026-12-07T16:00:00Z',
    createdAt: '2026-12-06T14:20:00Z',
    receipt: {
      id: 'rcpt-2',
      imageUrl: '/media/posters/poster-shita.jpg',
      fileName: 'fish-varizi-1038.png',
      imageHash: 'sha256:aa11c8...d04f',
      cardLast4: '3091',
      paidAtLabel: '۱۷:۵۲',
      bankRef: '774129803',
      submittedAt: '2026-12-06T14:25:00Z',
    },
    events: [
      {
        id: 'ev-4',
        actorName: 'پشتیبان ایتا (زهرا)',
        actorRole: 'support',
        fromStatus: 'pending_review',
        toStatus: 'approved',
        note: 'تطبیق با پیامک واریز و فعال‌سازی قصه شیتا',
        createdAt: '2026-12-06T14:35:00Z',
      },
    ],
  },
] as Order[]).map((o) => ({
  ...o,
  productCover: withBasePath(o.productCover),
  receipt: o.receipt ? { ...o.receipt, imageUrl: withBasePath(o.receipt.imageUrl) } : undefined,
}));

export const MOCK_DISCOUNTS: DiscountCode[] = [
  {
    id: 'disc-1',
    code: 'GHESSEH20',
    type: 'percent',
    value: 20,
    maxUses: 100,
    usedCount: 27,
    expiresAt: '2027-03-20T20:29:00Z',
    active: true,
  },
  {
    id: 'disc-2',
    code: 'BAHAR50',
    type: 'fixed',
    value: 250_000, // 25,000 Toman
    maxUses: 50,
    usedCount: 12,
    expiresAt: '2027-03-20T20:29:00Z',
    active: true,
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-1',
    actorName: 'پشتیبان ایتا (زهرا)',
    actorRole: 'support',
    action: 'ORDER_APPROVED',
    targetType: 'Order',
    targetLabel: 'QS-1038',
    details: 'تأیید واریز ۵۰٬۰۰۰ تومان و فعال‌سازی قصه شیتا برای ۰۹۱۲۷۷۷۳۳۲۲',
    createdAt: '2026-12-06T14:35:00Z',
  },
  {
    id: 'aud-2',
    actorName: 'مدیر کل (طه رئیسیان)',
    actorRole: 'owner',
    action: 'PRODUCT_PUBLISHED',
    targetType: 'Product',
    targetLabel: '۱۰ قصه صوتی مستقل + بسته کامل',
    details: 'انتشار ۱۰ قصه صوتی با پوستر اختصاصی (هر قصه ۵۰٬۰۰۰ تومان) و بسته کامل ۱۰۰٬۰۰۰ تومان',
    createdAt: '2026-12-07T10:15:00Z',
  },
];

export const INITIAL_BANK_SETTINGS: BankSettings = {
  cardNumber: '6219861048291734',
  iban: 'IR580560081180003492104001',
  accountHolder: 'مؤسسه آوای قصه (طه رئیسیان)',
  bankName: 'بانک سامان',
  maxDevicesDefault: 2,
  orderExpiryHours: 48,
  eitaaUrl: 'https://eitaa.com',
  telegramUrl: 'https://t.me/rahaakids',
  baleAlertEnabled: true,
};

export const REJECTION_REASONS = [
  'تصویر رسید ناخوانا یا بریده‌شده است',
  'مبلغ واریزی با مبلغ سفارش مطابقت ندارد',
  'شماره پیگیری یا ساعت واریز در پیامک بانک یافت نشد',
  'فیش ارسالی تکراری است',
];
