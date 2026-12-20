import type { MetadataRoute } from 'next';

// a club's site is never crawled
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
