// =============================================================================
// KairoshiPortfolio — Analytics Bot Denylist
// =============================================================================
// Substring (lowercase) yang bila muncul di User-Agent menandakan non-browser.
// Daftar kecil agar mudah dirawat; cukup untuk menyaring crawler umum
// dan tool CLI yang membanjiri endpoint visit.

export const BOT_USER_AGENT_TOKENS: readonly string[] = [
  'bot',
  'crawl',
  'spider',
  'scrapy',
  'slurp',
  'headless',
  'phantomjs',
  'puppeteer',
  'playwright',
  'lighthouse',
  'prerender',
  'preview',
  'facebookexternalhit',
  'curl',
  'wget',
  'python-requests',
  'python-urllib',
  'http-client',
  'axios',
  'node-fetch',
  'postman',
  'insomnia',
  'git/',
  'monitor',
  'uptime',
];
