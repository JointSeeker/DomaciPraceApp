/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

export type MemberId = 'vlasta' | 'ludva' | 'terezka' | 'viktor' | 'aria';
export type MemberType = 'adult' | 'kid9' | 'kid6';

export interface Member {
  id: MemberId;
  name: string;
  type: MemberType;
  age?: number;
  color: string;
  emoji: string;
}

export type ChoreRoleCode = 'A' | 'B' | 'C' | 'D' | 'E';

export interface ChoreRole {
  code: ChoreRoleCode;
  name: string;
  descriptionAdult: string;
  descriptionKids: string;
  emoji: string;
}

export type AnimalCategory = 'hens' | 'rabbits' | 'dog' | 'cats' | 'wood';

export interface AnimalTask {
  id: string;
  category: AnimalCategory;
  title: string;
  description: string;
  forKids: boolean; // true = zvládnou děti, false = spíš dospělí
  emoji: string;
}

/**
 * Základní barevné téma – můžeme kdykoli měnit na jednom místě.
 */
export const colors = {
  background: "#0F172A",
  card: "#111827",
  cardSoft: "#1F2937",
  border: "#374151",
  text: "#F9FAFB",
  textMuted: "#9CA3AF",
  accent: "#22C55E",
  accentSoft: "#16A34A",
  danger: "#EF4444",
  warning: "#F97316",
  info: "#3B82F6",

  // pro jednotlivé členy
  person: {
    vlasta: "#F472B6",
    ludva: "#60A5FA",
    terezka: "#A78BFA",
    viktor: "#34D399",
    aria: "#FACC15",
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: "700" as const,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 12,
    fontWeight: "400" as const,
  },
};

export const FAMILY_MEMBERS: Member[] = [
  {
    id: 'vlasta',
    name: 'Vlasta',
    type: 'adult',
    color: colors.person.vlasta,
    emoji: '🥘',
  },
  {
    id: 'ludva',
    name: 'Ludva',
    type: 'adult',
    color: colors.person.ludva,
    emoji: '🛠️',
  },
  {
    id: 'terezka',
    name: 'Terezka',
    type: 'adult',
    color: colors.person.terezka,
    emoji: '🎨',
  },
  {
    id: 'viktor',
    name: 'Viktor',
    type: 'kid9',
    age: 9,
    color: colors.person.viktor,
    emoji: '🎮',
  },
  {
    id: 'aria',
    name: 'Aria',
    type: 'kid6',
    age: 6,
    color: colors.person.aria,
    emoji: '🧸',
  },
];

export const CHORE_ROLES: ChoreRole[] = [
  {
    code: 'A',
    name: 'Jídlo & kuchyň',
    descriptionAdult: 'Vaření, plán jídel, myčka, nákupy.',
    descriptionKids:
      'Pomoc se stolováním, talíře, ubrousky, jednoduché věci kolem stolu.',
    emoji: '🍽️',
  },
  {
    code: 'B',
    name: 'Kuchyň & nádobí',
    descriptionAdult: 'Myčka, dřez, linka, sporák, tříděný odpad.',
    descriptionKids:
      'Vyndat příbory, dát krabičky na místo, srovnat židle, základní úklid.',
    emoji: '🧼',
  },
  {
    code: 'C',
    name: 'Společné prostory',
    descriptionAdult: 'Chodby, jídelna, vstup, vysátí, koše, boty.',
    descriptionKids:
      'Hračky z jídelny, srovnat boty, složit deky, donést věci na své místo.',
    emoji: '🧹',
  },
  {
    code: 'D',
    name: 'Koupelna & prádlo',
    descriptionAdult: 'WC, umyvadla, sprcha, praní, ručníky.',
    descriptionKids:
      'Roztřídit prádlo, dát ručníky na háčky, doplnit papír, dát pyžamo na místo.',
    emoji: '🛁',
  },
  {
    code: 'E',
    name: 'Pokoje & soukromí',
    descriptionAdult:
      'Ložnice rodičů (soukromí), dětský pokoj, povlečení, prach.',
    descriptionKids:
      'Ustlat postel, uklidit své hračky, připravit školní věci, odnést sklenice.',
    emoji: '🛏️',
  },
];

/**
 * Úkoly pro zvířata a dřevo – použijeme na obrazovce app/(tabs)/animals.tsx
 */
export const ANIMAL_TASKS: AnimalTask[] = [
  {
    id: 'hens-feed',
    category: 'hens',
    title: 'Nakrmit slepice',
    description: 'Dát zrní a zkontrolovat vodu.',
    forKids: true,
    emoji: '🐔',
  },
  {
    id: 'hens-eggs',
    category: 'hens',
    title: 'Posbírat vajíčka',
    description: 'Opatrně posbírat vajíčka z kurníku.',
    forKids: true,
    emoji: '🥚',
  },
  {
    id: 'rabbits-feed',
    category: 'rabbits',
    title: 'Nakrmít králíky',
    description: 'Granule, seno, čistá voda.',
    forKids: true,
    emoji: '🐇',
  },
  {
    id: 'rabbits-clean',
    category: 'rabbits',
    title: 'Základní úklid klece',
    description: 'Pomoc s vyhozením špinavé podestýlky (dospělý dohlíží).',
    forKids: true,
    emoji: '🧺',
  },
  {
    id: 'dog-care',
    category: 'dog',
    title: 'Postarat se o psa',
    description:
      'Naplnit misku, doplnit vodu, krátké pomazlení / protažení na zahradě.',
    forKids: true,
    emoji: '🐕',
  },
  {
    id: 'cats-care',
    category: 'cats',
    title: 'Postarat se o kočky',
    description: 'Miska, voda, zkontrolovat záchůdek (především dospělí).',
    forKids: false,
    emoji: '🐈',
  },
  {
    id: 'wood-carry',
    category: 'wood',
    title: 'Nosit dřevo do kotelny',
    description:
      'Nosit polínka (děti menší), dospělí těžší kusy.',
    forKids: true,
    emoji: '🪵',
  },
];

/**
 * Rotace rolí – 5týdenní cyklus.
 * Week 0: [Vlasta=A, Ludva=B, Terezka=C, Viktor=D, Aria=E]
 * Další týdny se role posouvají o 1.
 */
export const ROTATION_START = new Date('2025-11-03'); // pondělí

const MEMBER_ORDER: MemberId[] = ['vlasta', 'ludva', 'terezka', 'viktor', 'aria'];
const ROLE_ORDER: ChoreRoleCode[] = ['A', 'B', 'C', 'D', 'E'];

export interface WeeklyAssignment {
  memberId: MemberId;
  roleCode: ChoreRoleCode;
}

/**
 * Vrátí číslo týdne od začátku rotace (0–4) modulo 5.
 */
export function getRotationIndexForDate(date: Date): number {
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const diff = date.getTime() - ROTATION_START.getTime();
  const weeks = Math.floor(diff / msPerWeek);
  const idx = ((weeks % 5) + 5) % 5; // vždy 0–4
  return idx;
}

/**
 * Vrátí přidělené role pro jednotlivé členy v daném týdnu.
 * Zatím neřeší „děti jsou u mě / nejsou u mě“ – to budeme filtrovat až v UI.
 */
export function getWeeklyAssignments(date: Date): WeeklyAssignment[] {
  const rotIdx = getRotationIndexForDate(date);

  return MEMBER_ORDER.map((memberId, memberIndex) => {
    const roleIndex = (memberIndex + rotIdx) % ROLE_ORDER.length;
    return {
      memberId,
      roleCode: ROLE_ORDER[roleIndex],
    };
  });
}