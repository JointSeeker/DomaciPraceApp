import type { ChoreRoleCode, MemberId } from '../constants/theme';

/**
 * Uživatel – kdo se hlásí do appky (login).
 * Později můžeš rozšířit o email, avatar, atd.
 */
export interface User {
  id: string;
  name: string;
  email: string;
}

/**
 * Domácnost – jedna rodina / jedno "hnízdo".
 */
export interface Household {
  id: string;
  name: string;
  inviteCode: string; // např. "KADAN-1234"
}

/**
 * Člen domácnosti – konkrétní osoba v té domácnosti.
 */
export interface HouseholdMember {
  id: MemberId | string; // můžeš použít existující enum nebo čistý string
  householdId: string;
  name: string;
  type: 'adult' | 'kid9' | 'kid6';
  emoji: string;
  color: string;
  orderIndex: number; // pro rotaci rolí
}

/**
 * Definice role (A, B, C, D, E).
 */
export interface Role {
  code: ChoreRoleCode;
  name: string;
  descriptionAdult: string;
  descriptionKids: string;
}

/**
 * Šablona úkolu – z čeho se generují denní úkoly.
 */
export interface TaskTemplate {
  id: string;
  householdId: string;
  roleCode: ChoreRoleCode;
  label: string;
  forMemberType: 'adult' | 'kid9' | 'kid6' | 'any';
}

/**
 * Záznam o splnění úkolu pro konkrétní den.
 */
export interface TaskCompletion {
  id: string;
  householdId: string;
  memberId: string;
  taskTemplateId: string;
  date: string; // "YYYY-MM-DD"
  completedAt: string; // ISO datetime
  completedByUserId: string;
}

/**
 * DTO pro dnešní přehled – to, co vrátí backend pro obrazovky Today / Index.
 */
export interface TodayMemberOverviewDto {
  memberId: string;
  memberName: string;
  memberEmoji: string;
  memberColor: string;
  memberType: 'adult' | 'kid9' | 'kid6';

  roleCode: ChoreRoleCode;
  roleName: string;

  tasks: {
    id: string;       // ID TaskTemplate
    label: string;
    completed: boolean;
  }[];
}

export interface TodayOverviewResponse {
  householdId: string;
  date: string; // "YYYY-MM-DD"
  members: TodayMemberOverviewDto[];
}

/**
 * Payload pro togglování úkolu.
 */
export interface ToggleTaskCompletionRequest {
  householdId: string;
  memberId: string;
  taskTemplateId: string;
  date: string; // "YYYY-MM-DD"
  done: boolean;
}

export interface ToggleTaskCompletionResponse {
  success: boolean;
}