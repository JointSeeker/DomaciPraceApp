import {
    ANIMAL_TASKS,
    AnimalTask,
    CHORE_ROLES,
    ChoreRole,
    ChoreRoleCode,
    FAMILY_MEMBERS,
    getWeeklyAssignments,
    Member,
    MemberId,
    MemberType,
} from '../constants/theme';

/**
 * Map denních úkolů podle role a typu člena.
 * Přesunuté z Today screenu do společného servisu.
 */
type RoleTasksByMemberType = {
  [K in MemberType]?: string[];
};

const DAILY_ROLE_TASKS: Record<ChoreRoleCode, RoleTasksByMemberType> = {
  A: {
    adult: [
      'Naplánovat dnešní jídlo',
      'Připravit večeři',
      'Zkontrolovat lednici (co chybí)',
      'Myčka po večeři',
    ],
    kid9: [
      'Prostřít stůl',
      'Odnést talíře po jídle',
      'Otřít stůl',
    ],
    kid6: [
      'Přinést ubrousky',
      'Dát kelímky / hrnky na stůl',
    ],
  },
  B: {
    adult: [
      'Vyndat myčku ráno',
      'Naložit myčku večer',
      'Umyt dřez a linku',
      'Zkontrolovat tříděný odpad',
    ],
    kid9: [
      'Pomoc naložit myčku (talíře, příbory)',
      'Vyndat příbory z myčky',
    ],
    kid6: [
      'Podávat nádobí při vyndávání myčky',
    ],
  },
  C: {
    adult: [
      'Vyluxovat hlavní obytnou zónu',
      'Zamést / vytřít kuchyň',
      'Zkontrolovat předsíň (boty, bundy)',
    ],
    kid9: [
      'Srovnat boty v předsíni',
      'Posbírat věci ze země v obýváku',
    ],
    kid6: [
      'Sebrat hračky z obýváku',
    ],
  },
  D: {
    adult: [
      'Vynést hlavní koš',
      'Zkontrolovat koupelnu (ručníky, vana / sprcha)',
      'Zkontrolovat WC (papír, kartáč, čistota)',
    ],
    kid9: [
      'Vyměnit ručník na ruce v koupelně',
      'Dát prázdné ruličky od papíru do koše',
    ],
    kid6: [
      'Podávat nové roličky papíru',
      'Odnést prázdné obaly (např. šampón) do koše',
    ],
  },
  E: {
    adult: [
      'Krátký úklid ložnice (prach, noční stolky)',
      'Kontrola dětského pokoje (povlečení, okno)',
    ],
    kid9: [
      'Ustlat postel',
      'Uklidit psací stůl',
      'Připravit školní věci na zítra',
    ],
    kid6: [
      'Uklidit hračky v pokoji',
      'Plyšáky do koše / na postel',
      'Odnést sklenice / obaly do kuchyně',
    ],
  },
};

function findMember(memberId: MemberId): Member {
  const member = FAMILY_MEMBERS.find((m) => m.id === memberId);
  if (!member) {
    throw new Error(`Member with id "${memberId}" not found`);
  }
  return member;
}

function findRole(roleCode: ChoreRoleCode): ChoreRole {
  const role = CHORE_ROLES.find((r) => r.code === roleCode);
  if (!role) {
    throw new Error(`Role with code "${roleCode}" not found`);
  }
  return role;
}

/**
 * Vrací textové úkoly pro daný typ člena a roli.
 * (původní getTasksFor z Today screenu, jen přejmenované)
 */
function getRoleTasksForMemberType(
  memberType: MemberType,
  roleCode: ChoreRoleCode,
): string[] {
  const byRole = DAILY_ROLE_TASKS[roleCode];
  if (!byRole) return [];

  if (byRole[memberType]) {
    return byRole[memberType] as string[];
  }

  if (memberType === 'kid6' && byRole.kid9) {
    return byRole.kid9 as string[];
  }

  if (memberType === 'kid9' && byRole.kid6) {
    return byRole.kid6 as string[];
  }

  return [];
}

/**
 * Stabilní ID úkolu – stejné schéma, jako jsi měl v Today screen.
 */
function makeTaskId(
  memberId: MemberId,
  roleCode: ChoreRoleCode,
  index: number,
): string {
  return `${memberId}:${roleCode}:${index}`;
}

export interface ChoreTask {
  /** Stabilní identifikátor – používá se v completed mapě */
  id: string;
  /** Popisek úkolu */
  label: string;
  /** Kdo úkol má (kvůli případnému syncu / statistikám) */
  memberId: MemberId;
  /** Role, ze které úkol pochází */
  roleCode: ChoreRoleCode;
}

export interface MemberDayOverview {
  member: Member;
  role: ChoreRole;
  tasks: ChoreTask[];
}

/**
 * Vrátí úkoly pro konkrétního člena v daný den.
 */
export function getTasksFor(memberId: MemberId, date: Date): ChoreTask[] {
  const weeklyAssignments = getWeeklyAssignments(date);
  const assignment = weeklyAssignments.find((a) => a.memberId === memberId);
  if (!assignment) return [];

  const member = findMember(memberId);
  const taskLabels = getRoleTasksForMemberType(member.type, assignment.roleCode);

  return taskLabels.map((label, index) => ({
    id: makeTaskId(memberId, assignment.roleCode, index),
    label,
    roleCode: assignment.roleCode,
    memberId,
  }));
}

/**
 * Přehled pro celou domácnost v daný den – pro každý assignment:
 *  - member
 *  - role
 *  - jeho úkoly (ChoreTask[])
 */
export function getTodayOverviewForHousehold(
  date: Date,
): MemberDayOverview[] {
  const weeklyAssignments = getWeeklyAssignments(date);

  return weeklyAssignments.map(({ memberId, roleCode }) => {
    const member = findMember(memberId);
    const role = findRole(roleCode);
    const taskLabels = getRoleTasksForMemberType(member.type, roleCode);

    const tasks: ChoreTask[] = taskLabels.map((label, index) => ({
      id: makeTaskId(memberId, roleCode, index),
      label,
      roleCode,
      memberId,
    }));

    return { member, role, tasks };
  });
}

/**
 * Zvířecí / dřevěné úkoly – zatím neřeší datum,
 * ale máme je pod jednotným servisem pro úkoly.
 */
export function getAnimalTasksForDay(_date: Date): AnimalTask[] {
  return ANIMAL_TASKS;
}

/**
 * Přehled jen pro děti (Viktor + Aria) – použijeme v Kids screen.
 */
export function getKidsOverviewForWeek(date: Date): MemberDayOverview[] {
  const overview = getTodayOverviewForHousehold(date);
  return overview.filter((item) =>
    item.member.id === 'viktor' || item.member.id === 'aria',
  );
}