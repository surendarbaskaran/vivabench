import type { MetadataRoute } from 'next';
import { getAllExams } from '@/lib/exams';

const SITE_URL = 'https://vocabench.vercel.app';
const LAST_MODIFIED = '2026-12-13';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: LAST_MODIFIED, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/studio`, lastModified: LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/pricing`, lastModified: LAST_MODIFIED, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/login`, lastModified: LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/terms`, lastModified: LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/refund-policy`, lastModified: LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/consent`, lastModified: LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/contact`, lastModified: LAST_MODIFIED, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const examRoutes: MetadataRoute.Sitemap = getAllExams().map((exam) => ({
    url: `${SITE_URL}/exams/${exam.slug}`,
    lastModified: LAST_MODIFIED,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...examRoutes];
}
