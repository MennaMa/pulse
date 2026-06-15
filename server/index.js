require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const cron = require('node-cron');
const ws = require('ws');
const { load: cheerioLoad } = require('cheerio');

const app = express();
const PORT = process.env.PORT || 4000;

// ─── Clients ──────────────────────────────────────────────────────────────────
const NEWS_API_KEY     = process.env.NEWS_API_KEY;
const NEWSDATA_API_KEY = process.env.NEWSDATA_API_KEY;
const NEWS_API_BASE    = 'https://newsapi.org/v2';
const NEWSDATA_BASE    = 'https://newsdata.io/api/1/latest';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
  { realtime: { transport: ws } }
);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174',
    /\.vercel\.app$/,          // any Vercel preview/production domain
  ],
  credentials: true,
}));
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ─── Category Maps ────────────────────────────────────────────────────────────
// NewsAPI categories
const NEWSAPI_CATEGORIES = {
  business:      'business',
  technology:    'technology',
  sports:        'sports',
  science:       'science',
  health:        'health',
  politics:      'general',
  world:         'general',
  entertainment: 'entertainment',
};

// NewsData.io categories (slightly different names)
const NEWSDATA_CATEGORIES = {
  business:      'business',
  technology:    'technology',
  sports:        'sports',
  science:       'science',
  health:        'health',
  politics:      'politics',
  world:         'world',
  entertainment: 'entertainment',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function mapCategoryLabel(raw) {
  const map = {
    business:      'BUSINESS',
    technology:    'TECHNOLOGY',
    sports:        'SPORTS',
    science:       'SCIENCE',
    health:        'HEALTH',
    entertainment: 'ENTERTAINMENT',
    general:       'WORLD',
    politics:      'POLITICS',
    world:         'WORLD',
    top:           'WORLD',
  };
  return map[(raw || '').toLowerCase()] || 'WORLD';
}

// Convert a NewsAPI article → DB row
function fromNewsAPI(item, categoryKey, region) {
  return {
    title:        (item.title || '').slice(0, 500),
    excerpt:      (item.description || '').slice(0, 1000),
    content:      (item.content || item.description || '').replace(/\[\+\d+ chars\]$/, '').trim(),
    category:     mapCategoryLabel(NEWSAPI_CATEGORIES[categoryKey] || categoryKey),
    author:       item.author || item.source?.name || 'Staff Reporter',
    image_url:    item.urlToImage || null,
    reading_time: Math.max(1, Math.ceil(((item.content || '').length || 500) / 1000)),
    published_at: item.publishedAt || new Date().toISOString(),
    source_url:   item.url || null,
    region,
  };
}

// Convert a NewsData.io article → DB row
function fromNewsData(item, categoryKey, region) {
  const cat = Array.isArray(item.category) ? item.category[0] : (item.category || categoryKey);
  return {
    title:        (item.title || '').slice(0, 500),
    excerpt:      (item.description || '').slice(0, 1000),
    content:      (!item.content || item.content.includes('ONLY AVAILABLE'))
                    ? (item.description || '')
                    : item.content.trim(),
    category:     mapCategoryLabel(cat),
    author:       (Array.isArray(item.creator) ? item.creator[0] : item.creator) || item.source_name || 'Staff Reporter',
    image_url:    item.image_url || null,
    reading_time: 3,
    published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
    source_url:   item.link || null,
    region,
  };
}

// Upsert articles into Supabase
async function upsertArticles(articles) {
  if (!articles.length) return 0;
  const valid = articles.filter(a => a.title && a.title !== '[Removed]' && a.title.length > 5);
  if (!valid.length) return 0;

  const { error } = await supabase
    .from('articles')
    .upsert(valid, { onConflict: 'title', ignoreDuplicates: true });

  if (error) { console.error('❌ Upsert error:', error.message); return 0; }
  return valid.length;
}

// ─── NewsAPI Sync (WORLD) ─────────────────────────────────────────────────────
async function syncFromNewsAPI(categories = Object.keys(NEWSAPI_CATEGORIES)) {
  let total = 0;
  for (const cat of categories) {
    try {
      const { data } = await axios.get(`${NEWS_API_BASE}/top-headlines`, {
        params: { category: NEWSAPI_CATEGORIES[cat], language: 'en', pageSize: 10, apiKey: NEWS_API_KEY },
        timeout: 8000,
      });
      const articles = (data.articles || [])
        .filter(a => a.urlToImage && a.title !== '[Removed]')
        .map(a => fromNewsAPI(a, cat, 'WORLD'));

      const saved = await upsertArticles(articles);
      if (saved) console.log(`  ✅ NewsAPI [WORLD/${cat}]: ${saved} articles`);
      await new Promise(r => setTimeout(r, 1100)); // rate limit
    } catch (err) {
      console.error(`  ❌ NewsAPI [${cat}]:`, err.message);
    }
  }
  return total;
}

// ─── NewsData.io Sync (India) ─────────────────────────────────────────────────
async function syncFromNewsData(categories = Object.keys(NEWSDATA_CATEGORIES), region = 'IN') {
  let total = 0;
  const country = region === 'IN' ? 'in' : null;

  for (const cat of categories) {
    try {
      const params = {
        apikey:   NEWSDATA_API_KEY,
        category: NEWSDATA_CATEGORIES[cat],
        language: 'en',
        size:     10,
      };
      if (country) params.country = country;

      const { data } = await axios.get(NEWSDATA_BASE, { params, timeout: 10000 });

      if (data.status !== 'success') {
        console.error(`  ❌ NewsData [${cat}]:`, data.results?.message || 'unknown error');
        continue;
      }

      const articles = (data.results || [])
        .filter(a => a.image_url && a.title && ['en', 'english'].includes(a.language))
        .map(a => fromNewsData(a, cat, region));

      const saved = await upsertArticles(articles);
      if (saved) console.log(`  ✅ NewsData [${region}/${cat}]: ${saved} articles`);
      await new Promise(r => setTimeout(r, 1200)); // rate limit
    } catch (err) {
      console.error(`  ❌ NewsData [${cat}]:`, err.message);
    }
  }
  return total;
}

// ─── Master Sync ──────────────────────────────────────────────────────────────
async function syncAll() {
  console.log('\n🔄 Syncing WORLD news from NewsAPI...');
  await syncFromNewsAPI();

  console.log('\n🔄 Syncing INDIA news from NewsData.io...');
  await syncFromNewsData(Object.keys(NEWSDATA_CATEGORIES), 'IN');

  console.log('\n🔄 Syncing WORLD news from NewsData.io (supplement)...');
  await syncFromNewsData(Object.keys(NEWSDATA_CATEGORIES), 'WORLD');
}

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get('/health', (_req, res) => {
  res.json({
    status: 'UP',
    service: 'Pulse News API Server',
    sources: ['NewsAPI', 'NewsData.io'],
    timestamp: new Date().toISOString(),
  });
});

// Proxy: NewsData.io headlines (used for live search)
app.get('/news/top-headlines', async (req, res) => {
  try {
    const { category = 'top', region = 'WORLD', pageSize = 20 } = req.query;
    const params = {
      apikey:   NEWSDATA_API_KEY,
      category: NEWSDATA_CATEGORIES[category.toLowerCase()] || 'top',
      language: 'en',
      size:     pageSize,
    };
    if (region === 'IN') params.country = 'in';

    const { data } = await axios.get(NEWSDATA_BASE, { params, timeout: 10000 });
    const articles = (data.results || [])
      .filter(a => a.image_url && a.title && ['en', 'english'].includes(a.language))
      .map(a => fromNewsData(a, category, region));

    res.json({ status: 'ok', total: data.totalResults, articles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Proxy: NewsData.io search
app.get('/news/search', async (req, res) => {
  try {
    const { q, region = 'WORLD', pageSize = 20 } = req.query;
    if (!q) return res.status(400).json({ error: 'q param required' });

    const params = { apikey: NEWSDATA_API_KEY, q, language: 'en', size: pageSize };
    if (region === 'IN') params.country = 'in';

    const { data } = await axios.get(NEWSDATA_BASE, { params, timeout: 10000 });
    const articles = (data.results || [])
      .filter(a => a.image_url && a.title)
      .map(a => fromNewsData(a, 'general', region));

    res.json({ status: 'ok', total: data.totalResults, articles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Content Scraper ─────────────────────────────────────────────────────────
async function scrapeContent(url) {
  if (!url) return null;
  try {
    const { data: html } = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; PulseNewsBot/1.0)',
        'Accept': 'text/html',
      },
    });
    const $ = cheerioLoad(html);

    // Remove clutter
    $('script, style, nav, header, footer, aside, .ad, .ads, .advertisement, .social, .share, .comment, .sidebar, iframe, form').remove();

    // Try best selectors in order of quality
    const selectors = [
      'article',
      '[itemprop="articleBody"]',
      '.article-body',
      '.article-content',
      '.post-content',
      '.entry-content',
      '.story-body',
      '.content-body',
      'main',
    ];

    let text = '';
    for (const sel of selectors) {
      const el = $(sel);
      if (el.length) {
        text = el
          .find('p')
          .map((_, p) => $(p).text().trim())
          .get()
          .filter(t => t.length > 40)  // skip short/nav paragraphs
          .join('\n\n');
        if (text.length > 200) break;
      }
    }

    // Final fallback: all paragraphs on page
    if (text.length < 200) {
      text = $('p')
        .map((_, p) => $(p).text().trim())
        .get()
        .filter(t => t.length > 40)
        .join('\n\n');
    }

    return text.length > 100 ? text : null;
  } catch (err) {
    console.warn(`  ⚠️  Scrape failed [${url?.slice(0, 60)}]:`, err.message);
    return null;
  }
}

// GET /news/scrape?url=... — scrape a single article URL on demand
app.get('/news/scrape', async (req, res) => {
  const { url, id } = req.query;
  if (!url) return res.status(400).json({ error: 'url param required' });

  const content = await scrapeContent(url);
  if (!content) return res.status(422).json({ error: 'Could not extract content from page' });

  // If article ID given, update Supabase too
  if (id) {
    await supabase.from('articles').update({ content }).eq('id', id);
  }

  res.json({ status: 'ok', length: content.length, content });
});

// POST /news/scrape-all — backfill content for articles with truncated/missing content
app.post('/news/scrape-all', async (_req, res) => {
  res.json({ status: 'ok', message: 'Scraping started in background — check server logs' });

  // Run async after response
  (async () => {
    const { data: articles } = await supabase
      .from('articles')
      .select('id, title, content, source_url')
      .or('content.is.null,content.ilike.%ONLY AVAILABLE%,content.ilike.%chars]%')
      .not('source_url', 'is', null)
      .limit(30);

    if (!articles?.length) { console.log('No articles need scraping.'); return; }
    console.log(`\n🕷️  Scraping content for ${articles.length} articles...`);

    let fixed = 0;
    for (const article of articles) {
      const content = await scrapeContent(article.source_url);
      if (content) {
        await supabase.from('articles').update({ content }).eq('id', article.id);
        console.log(`  ✅ Scraped: ${article.title.slice(0, 60)}`);
        fixed++;
      }
      await new Promise(r => setTimeout(r, 500));
    }
    console.log(`\n🕷️  Done — ${fixed}/${articles.length} articles updated\n`);
  })();
});

// Manual sync trigger
app.post('/news/sync', async (_req, res) => {
  try {
    console.log('🔄 Manual sync triggered...');
    await syncAll();
    res.json({ status: 'ok', message: 'Sync complete — both sources, both regions' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sync status
app.get('/news/sync/status', async (_req, res) => {
  try {
    const { count: total } = await supabase.from('articles').select('*', { count: 'exact', head: true });
    const { count: india } = await supabase.from('articles').select('*', { count: 'exact', head: true }).eq('region', 'IN');
    const { count: world } = await supabase.from('articles').select('*', { count: 'exact', head: true }).eq('region', 'WORLD');
    const { data: latest } = await supabase.from('articles').select('title,category,region,published_at').order('created_at', { ascending: false }).limit(3);
    res.json({ status: 'ok', total, world, india, latest });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Scheduled Sync — every 4 hours ──────────────────────────────────────────
cron.schedule('0 */4 * * *', async () => {
  console.log('\n⏰ Scheduled sync (every 4 hours)...');
  await syncAll();
  console.log('⏰ Scheduled sync done\n');
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log('');
  console.log('🚀 Pulse News API Server running!');
  console.log(`   http://localhost:${PORT}`);
  console.log('');
  console.log('📡 Sources: NewsAPI (World) + NewsData.io (India + World)');
  console.log('');
  console.log('📌 Endpoints:');
  console.log('   GET  /health');
  console.log('   GET  /news/top-headlines?category=business&region=IN');
  console.log('   GET  /news/search?q=india&region=IN');
  console.log('   GET  /news/scrape?url=<article_url>&id=<uuid>');
  console.log('   POST /news/scrape-all   (backfill truncated content)');
  console.log('   POST /news/sync');
  console.log('   GET  /news/sync/status');
  console.log('');

  await syncAll();
  const { count } = await supabase.from('articles').select('*', { count: 'exact', head: true });
  console.log(`\n✅ Ready — ${count} total articles in Supabase\n`);
});
