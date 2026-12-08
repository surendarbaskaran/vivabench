'use client';

import { SavedAttempt } from '@/lib/exams/types';

const ATTEMPTS_KEY = 'vivabench_attempts_v1';
const PLAN_KEY = 'vivabench_plan_v1';

export interface UserPlanState {
  planType: 'free' | 'exam-pass' | 'pro-monthly';
  creditsRemaining: number;
  unlockedExamSlug?: string;
  updatedAt: string;
}

const DEFAULT_PLAN: UserPlanState = {
  planType: 'free',
  creditsRemaining: 2,
  updatedAt: new Date().toISOString(),
};

export function getSavedAttempts(): SavedAttempt[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as SavedAttempt[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: SavedAttempt): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getSavedAttempts();
    const updated = [attempt, ...existing].slice(0, 50);
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota issues
  }
}

export function getUserPlan(): UserPlanState {
  if (typeof window === 'undefined') return DEFAULT_PLAN;
  try {
    const raw = window.localStorage.getItem(PLAN_KEY);
    return raw ? (JSON.parse(raw) as UserPlanState) : DEFAULT_PLAN;
  } catch {
    return DEFAULT_PLAN;
  }
}

export function setUserPlan(plan: UserPlanState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  } catch {
    // ignore
  }
}

export function consumeCredit(): UserPlanState {
  const plan = getUserPlan();
  if (plan.planType === 'pro-monthly') return plan;
  const updated: UserPlanState = {
    ...plan,
    creditsRemaining: Math.max(0, plan.creditsRemaining - 1),
    updatedAt: new Date().toISOString(),
  };
  setUserPlan(updated);
  return updated;
}
