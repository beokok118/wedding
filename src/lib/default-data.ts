import type { GuestLink, WeddingConfig, WishEntry } from '@/types/wedding';

export const DEFAULT_INVITATION_ID = 'default';
export const DEFAULT_INVITATION_SLUG = 'mong-tien-tan-phat';

export function slugifyText(input: string): string {
  const cleaned = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `thiep-${Date.now().toString(36)}`;
}

export const DEFAULT_WEDDING_CONFIG: WeddingConfig = {
  theme: 'pastel',
  openingStyle: 'curtain',
  ambientEffect: 'sakura',
  ambientDensity: 'medium',
  autoScroll: {
    enabled: true,
    speed: 'medium',
  },
  sections: {
    couple: true,
    loveStory: false,
    calendar: true,
    events: true,
    gallery: true,
    rsvp: true,
    wishes: false,
    giftBox: true,
    wishTicker: false,
  },
  couple: {
    groomName: 'Tấn Phát',
    groomFullName: 'Trần Tấn Phát',
    groomBio: 'Em là bình yên anh muốn giữ',
    groomImage:
      'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/3bf7968f-d534-45fb-9031-f437361e9067.jpg',
    brideName: 'Mộng Tiền',
    brideFullName: 'Phạm Thị Mộng Tiền',
    brideBio: 'Anh là hạnh phúc em muốn trao.',
    brideImage:
      'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/947c701a-bd7c-4a30-a770-345a820c08cb.jpg',
    monogram: 'TP',
  },
  families: {
    groomFather: 'Ông Trần Văn Quân',
    groomMother: 'Bà Hà Thị Ngọc Giàu',
    groomAddress: 'Ấp Mỹ Thành, xã Mỹ Quới, thị xã Ngã Năm, TP. Cần Thơ',
    brideFather: 'Ông Phạm Thành Long',
    brideMother: 'Bà Nguyễn Hồng So',
    brideAddress: 'Ấp Sùng Tân, xã Nhuận Phú Tân, T. Vĩnh Long',
  },
  weddingDate: '2027-01-22',
  weddingTime: '17:00',
  lunarDate: 'Tức Ngày 15 Tháng 12 Năm Bính Ngọ',
  hero: {
    image:
      'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/3bf7968f-d534-45fb-9031-f437361e9067.jpg',
    subtitle: "WE'RE GETTING MARRIED!",
    quote: '“Em là bình yên anh muốn giữ — Anh là hạnh phúc em muốn trao.”',
    invitationHeading: 'Trân Trọng Kính Mời',
  },
  footer: {
    thankYouTitle: 'Lời Cảm Ơn',
    thankYouMessage:
      'Trân trọng cảm ơn Quý khách đã dành thời gian đến chung vui và chúc phúc cho chúng tôi. Sự hiện diện của Quý vị là niềm vinh hạnh và hạnh phúc lớn lao của gia đình chúng tôi.',
    closingImage:
      'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/754c0b13-ce65-401b-ae6a-828bb860459b.jpg',
  },
  music: {
    enabled: true,
    mode: 'url',
    presetId: 'canon-in-d',
    url: 'https://assets.cinelove.me/mp3/5ec93b83-af0e-467b-8e2f-0209295fe912.mp3',
    title: 'Alex Warren - Ordinary',
    volume: 0.75,
    allowGuestSwitch: true,
  },
  events: [
    {
      id: 'evt-vu-quy',
      title: 'Tiệc Mừng Lễ Vu Quy',
      date: '2027-01-22',
      time: '17:00',
      venue: 'Tại Tư Gia Nhà Gái',
      address: 'Ấp Sùng Tân, xã Nhuận Phú Tân, Tỉnh Vĩnh Long',
      mapUrl: '',
      mapQuery: 'Ấp Sùng Tân, xã Nhuận Phú Tân, Tỉnh Vĩnh Long',
    },
  ],
  loveStory: [
    {
      id: 'story-1',
      date: 'Khoảnh khắc đầu tiên',
      title: 'Gặp Gỡ & Thương Nhau',
      description:
        'Giữa dòng đời vội vã, hai trái tim đã tìm thấy nhau và cùng nhau viết nên hành trình hạnh phúc.',
      image:
        'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/bf68fa29-724a-4cc5-9e71-5095003ced50.jpg',
    },
    {
      id: 'story-2',
      date: 'Đồng hành',
      title: 'Cùng Nhau Trưởng Thành',
      description:
        'Từng chuyến đi, từng nụ cười giản dị đã giúp chúng mình hiểu rằng bình yên thật sự là ở cạnh nhau.',
      image:
        'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/400f57b8-6c28-4596-8d33-e12d707ad4c0.jpg',
    },
    {
      id: 'story-3',
      date: '22 · 01 · 2027',
      title: 'Về Chung Một Nhà',
      description:
        'Hạnh phúc trọn vẹn khi cùng nắm tay nhau bước vào lễ đường trong sự chúc phúc của gia đình và bạn bè.',
      image:
        'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/d8ff41b0-a15a-498d-9a19-4739c98c635c.jpg',
    },
  ],
  gallery: [
    {
      id: 'gal-1',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/bf68fa29-724a-4cc5-9e71-5095003ced50.jpg',
      caption: 'Nụ hôn dưới ánh nắng',
    },
    {
      id: 'gal-2',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/400f57b8-6c28-4596-8d33-e12d707ad4c0.jpg',
      caption: 'Khoảnh khắc bình yên',
    },
    {
      id: 'gal-3',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/947c701a-bd7c-4a30-a770-345a820c08cb.jpg',
      caption: 'Hạnh phúc rạng ngời',
    },
    {
      id: 'gal-4',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/2ebd4c94-03f3-4318-8292-16fd27660f66.jpg',
      caption: 'Áo dài Song Hỷ',
    },
    {
      id: 'gal-5',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/b763b2b9-d2ea-45e8-acc2-0affac466ff2.jpg',
      caption: 'Ngày vui đáng nhớ',
    },
    {
      id: 'gal-6',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/2c47688d-c5cf-42ec-808b-82fbb1b84b10.jpg',
      caption: 'Trăm năm hạnh phúc',
    },
    {
      id: 'gal-7',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/93152df0-b38c-4095-b2cc-3f1c29898b4e.jpg',
      caption: 'My Love',
    },
    {
      id: 'gal-8',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/d8ff41b0-a15a-498d-9a19-4739c98c635c.jpg',
      caption: 'Thiệp hồng chung đôi',
    },
    {
      id: 'gal-9',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/3bf7968f-d534-45fb-9031-f437361e9067.jpg',
      caption: 'Mộng Tiền & Tấn Phát',
    },
    {
      id: 'gal-10',
      url: 'https://assets.cinelove.me/partner/partner_ce4082a7_1779540709282/754c0b13-ce65-401b-ae6a-828bb860459b.jpg',
      caption: 'Mãi mãi bên nhau',
    },
  ],
  gifts: {
    enabled: true,
    title: 'Hộp Mừng Cưới',
    subtitle: 'Sự hiện diện của Quý khách là món quà quý giá nhất.',
    groomBank: {
      bankCode: 'VCB',
      bankName: 'Vietcombank',
      accountNumber: '',
      accountName: 'TRAN TAN PHAT',
      note: 'Mung cuoi Mong Tien Tan Phat',
      customQrUrl: '',
    },
    brideBank: {
      bankCode: 'VCB',
      bankName: 'Vietcombank',
      accountNumber: '',
      accountName: 'PHAM THI MONG TIEN',
      note: 'Mung cuoi Mong Tien Tan Phat',
      customQrUrl: '',
    },
  },
};

export const DEFAULT_WISHES: WishEntry[] = [
  {
    id: 'wish-seed-1',
    invitationId: DEFAULT_INVITATION_ID,
    name: 'Hoàng Nam & Mai Anh',
    relation: 'Bạn thân',
    message:
      'Chúc Mộng Tiền & Tấn Phát trăm năm hạnh phúc, sớm đón thiên thần nhỏ và mãi yêu thương nhau như thuở ban đầu!',
    isVisible: true,
    createdAt: '2026-12-20T08:00:00.000Z',
  },
  {
    id: 'wish-seed-2',
    invitationId: DEFAULT_INVITATION_ID,
    name: 'Chị Ngọc Lan',
    relation: 'Đồng nghiệp cô dâu',
    message:
      'Thật vui khi được chứng kiến ngày trọng đại của Mộng Tiền và Tấn Phát. Hẹn gặp hai em ngày 22/01 nhé!',
    isVisible: true,
    createdAt: '2026-12-21T10:30:00.000Z',
  },
  {
    id: 'wish-seed-3',
    invitationId: DEFAULT_INVITATION_ID,
    name: 'Anh Tuấn Anh',
    relation: 'Họ hàng',
    message:
      'Chúc mừng hai gia đình! Chúc đôi uyên ương sắt son, bình an và luôn rạng rỡ trên hành trình mới.',
    isVisible: true,
    createdAt: '2026-12-22T14:15:00.000Z',
  },
];

export const DEFAULT_GUESTS: GuestLink[] = [
  {
    id: 'guest-seed-1',
    invitationId: DEFAULT_INVITATION_ID,
    name: 'Anh Minh Hoàng & Gia đình',
    group: 'Bạn chú rể',
    createdAt: '2026-12-20T08:00:00.000Z',
  },
  {
    id: 'guest-seed-2',
    invitationId: DEFAULT_INVITATION_ID,
    name: 'Chị Thu Trang',
    group: 'Đồng nghiệp cô dâu',
    createdAt: '2026-12-20T08:05:00.000Z',
  },
];
