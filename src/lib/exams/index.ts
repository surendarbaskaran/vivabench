import { EXAM_PACKS } from './packs';
import { ExamCategory, ExamPack } from './types';

export * from './types';

export function getAllExams(): ExamPack[] {
  return EXAM_PACKS;
}

export function getExamBySlug(slug: string): ExamPack | undefined {
  return EXAM_PACKS.find((exam) => exam.slug === slug);
}

export function getExamsByCategory(category: ExamCategory | 'all'): ExamPack[] {
  if (category === 'all') return EXAM_PACKS;
  return EXAM_PACKS.filter((exam) => exam.category === category);
}

export const CATEGORY_LABELS: Record<ExamCategory | 'all', string> = {
  all: 'All 8 Tracks',
  'academic-research': 'PhD & Thesis Vivas',
  interviews: 'Custom Interviews',
  language: 'Language Exams',
  healthcare: 'Healthcare OSCEs',
  'career-civil': 'Vocational & Civil',
};
