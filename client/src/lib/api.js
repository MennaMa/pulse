import { supabase } from '../lib/supabase';

// ─── Articles ────────────────────────────────────────────────────────────────

export async function fetchArticles({ category, limit = 20, offset = 0, region } = {}) {
  if (!supabase) return null;

  let query = supabase
    .from('articles')
    .select('*')
    .order('published_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (category && category !== 'all') {
    query = query.eq('category', category.toUpperCase());
  }
  if (region) {
    query = query.eq('region', region);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function fetchArticleById(id) {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function searchArticles(term) {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .or(`title.ilike.%${term}%,excerpt.ilike.%${term}%`)
    .order('published_at', { ascending: false })
    .limit(20);
  if (error) throw error;
  return data;
}

// ─── Bookmarks ───────────────────────────────────────────────────────────────

export async function fetchBookmarks(userId) {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('bookmarks')
    .select('article_id, articles(*)')
    .eq('user_id', userId);
  if (error) throw error;
  return data.map(b => b.articles);
}

export async function addBookmark(userId, articleId) {
  if (!supabase) return;
  const { error } = await supabase
    .from('bookmarks')
    .insert({ user_id: userId, article_id: articleId });
  if (error) throw error;
}

export async function removeBookmark(userId, articleId) {
  if (!supabase) return;
  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('user_id', userId)
    .eq('article_id', articleId);
  if (error) throw error;
}

export async function isBookmarked(userId, articleId) {
  if (!supabase) return false;
  const { data, error } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('user_id', userId)
    .eq('article_id', articleId)
    .maybeSingle();
  if (error) throw error;
  return !!data;
}
