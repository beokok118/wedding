import { z } from 'zod';

export type ThemeId = 'editorial' | 'traditional' | 'pastel';
export type OpeningStyle = 'envelope' | 'curtain' | 'editorial' | 'none';
export type AmbientEffect =
  | 'sakura'
  | 'rose-petals'
  | 'snow'
  | 'hearts'
  | 'gold-glitter'
  | 'confetti'
  | 'butterflies'
  | 'petals'
  | 'sparkles'
  | 'none';
export type AmbientDensity = 'light' | 'medium' | 'rich';
export type MusicMode = 'builtin' | 'url';
export type AutoScrollSpeed = 'slow' | 'medium' | 'fast';
export type WeddingMusicPresetId =
  | 'canon-in-d'
  | 'bridal-chorus'
  | 'wedding-march'
  | 'romantic-ballad'
  | 'love-waltz';
export type RsvpSide = 'groom' | 'bride' | 'both';

export const bankInfoSchema = z.object({
  bankCode: z.string().max(20).default('VCB'),
  bankName: z.string().max(120).default('Vietcombank'),
  accountNumber: z.string().max(50).default(''),
  accountName: z.string().max(120).default(''),
  note: z.string().max(120).default('Mung cuoi'),
  customQrUrl: z.string().max(500).default(''),
});

export const eventItemSchema = z.object({
  id: z.string().min(1).max(80),
  title: z.string().min(1).max(120),
  date: z.string().max(60),
  time: z.string().max(60),
  venue: z.string().max(200),
  address: z.string().max(300),
  mapUrl: z.string().max(500).default(''),
  mapQuery: z.string().max(300).default(''),
});

export const loveStoryItemSchema = z.object({
  id: z.string().min(1).max(80),
  date: z.string().max(60),
  title: z.string().min(1).max(150),
  description: z.string().max(1000),
  image: z.string().max(500).default(''),
});

export const galleryItemSchema = z.object({
  id: z.string().min(1).max(80),
  url: z.string().min(1).max(500),
  caption: z.string().max(200).default(''),
});

export const ambientEffectEnum = z.enum([
  'sakura',
  'rose-petals',
  'snow',
  'hearts',
  'gold-glitter',
  'confetti',
  'butterflies',
  'petals',
  'sparkles',
  'none',
]);

export const ambientDensityEnum = z.enum(['light', 'medium', 'rich']);

export const weddingConfigSchema = z.object({
  theme: z.enum(['editorial', 'traditional', 'pastel']),
  openingStyle: z.enum(['envelope', 'curtain', 'editorial', 'none']),
  ambientEffect: ambientEffectEnum,
  ambientDensity: ambientDensityEnum.default('medium'),
  autoScroll: z
    .object({
      enabled: z.boolean().default(true),
      speed: z.enum(['slow', 'medium', 'fast']).default('medium'),
    })
    .default({ enabled: true, speed: 'medium' }),
  sections: z.object({
    couple: z.boolean(),
    loveStory: z.boolean(),
    calendar: z.boolean(),
    events: z.boolean(),
    gallery: z.boolean(),
    rsvp: z.boolean(),
    wishes: z.boolean(),
    giftBox: z.boolean(),
    wishTicker: z.boolean(),
  }),
  couple: z.object({
    groomName: z.string().min(1).max(80),
    groomFullName: z.string().max(120),
    groomBio: z.string().max(500),
    groomImage: z.string().max(500),
    brideName: z.string().min(1).max(80),
    brideFullName: z.string().max(120),
    brideBio: z.string().max(500),
    brideImage: z.string().max(500),
    monogram: z.string().max(10),
  }),
  families: z.object({
    groomFather: z.string().max(120),
    groomMother: z.string().max(120),
    groomAddress: z.string().max(250),
    brideFather: z.string().max(120),
    brideMother: z.string().max(120),
    brideAddress: z.string().max(250),
  }),
  weddingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày cưới phải có định dạng YYYY-MM-DD'),
  weddingTime: z.string().max(20),
  lunarDate: z.string().max(120),
  hero: z.object({
    image: z.string().max(500),
    subtitle: z.string().max(120),
    quote: z.string().max(500),
    invitationHeading: z.string().max(120),
  }),
  footer: z.object({
    thankYouTitle: z.string().max(120),
    thankYouMessage: z.string().max(600),
    closingImage: z.string().max(500).default(''),
  }),
  music: z.object({
    enabled: z.boolean(),
    mode: z.enum(['builtin', 'url']),
    presetId: z
      .enum(['canon-in-d', 'bridal-chorus', 'wedding-march', 'romantic-ballad', 'love-waltz'])
      .default('canon-in-d'),
    url: z.string().max(500),
    title: z.string().max(120),
    volume: z.number().min(0.1).max(1).default(0.75),
    allowGuestSwitch: z.boolean().default(true),
  }),
  events: z.array(eventItemSchema),
  loveStory: z.array(loveStoryItemSchema),
  gallery: z.array(galleryItemSchema),
  gifts: z.object({
    enabled: z.boolean(),
    title: z.string().max(120),
    subtitle: z.string().max(300),
    groomBank: bankInfoSchema,
    brideBank: bankInfoSchema,
  }),
});

export type BankInfo = z.infer<typeof bankInfoSchema>;
export type EventItem = z.infer<typeof eventItemSchema>;
export type LoveStoryItem = z.infer<typeof loveStoryItemSchema>;
export type GalleryItem = z.infer<typeof galleryItemSchema>;
export type WeddingConfig = z.infer<typeof weddingConfigSchema>;

export interface InvitationRecord {
  id: string;
  slug: string;
  title: string;
  isDefault: boolean;
  isPublished: boolean;
  config: WeddingConfig;
  createdAt: string;
  updatedAt: string;
}

export interface InvitationStats {
  rsvpCount: number;
  attendingGuests: number;
  wishCount: number;
  guestLinkCount: number;
}

export interface RsvpEntry {
  id: string;
  invitationId: string;
  name: string;
  phone: string;
  attending: boolean;
  guestCount: number;
  side: RsvpSide;
  message: string;
  createdAt: string;
}

export interface WishEntry {
  id: string;
  invitationId: string;
  name: string;
  relation: string;
  message: string;
  isVisible: boolean;
  createdAt: string;
}

export interface GuestLink {
  id: string;
  invitationId: string;
  name: string;
  group: string;
  createdAt: string;
}

export interface StorageModeInfo {
  db: 'neon' | 'local' | 'ephemeral';
  blob: 'vercel-blob' | 'local';
  usingDefaultPassword: boolean;
}

export const createRsvpSchema = z.object({
  invitationId: z.string().max(80).optional(),
  name: z.string().trim().min(1, 'Vui lòng nhập tên của bạn').max(100),
  phone: z.string().trim().max(30).optional().default(''),
  attending: z.boolean(),
  guestCount: z.number().int().min(1).max(20).default(1),
  side: z.enum(['groom', 'bride', 'both']).default('both'),
  message: z.string().trim().max(500).optional().default(''),
});

export const createWishSchema = z.object({
  invitationId: z.string().max(80).optional(),
  name: z.string().trim().min(1, 'Vui lòng nhập tên của bạn').max(100),
  relation: z.string().trim().max(80).optional().default('Bạn bè'),
  message: z.string().trim().min(2, 'Vui lòng nhập lời chúc').max(600),
});

export const createGuestSchema = z.object({
  name: z.string().trim().min(1, 'Tên khách mời không được để trống').max(120),
  group: z.string().trim().max(80).optional().default('Khách mời'),
});

export const createInvitationSchema = z.object({
  title: z.string().trim().min(1, 'Vui lòng nhập tên thiệp').max(120),
  slug: z.string().trim().max(120).optional().default(''),
  cloneFromId: z.string().max(80).optional(),
  theme: z.enum(['editorial', 'traditional', 'pastel']).optional(),
  openingStyle: z.enum(['envelope', 'curtain', 'editorial', 'none']).optional(),
  ambientEffect: ambientEffectEnum.optional(),
});

export const updateInvitationSchema = z.object({
  title: z.string().trim().min(1, 'Tên thiệp không được để trống').max(120).optional(),
  slug: z.string().trim().min(1, 'Đường dẫn slug không được để trống').max(120).optional(),
  isPublished: z.boolean().optional(),
  isDefault: z.boolean().optional(),
  config: weddingConfigSchema.optional(),
});
