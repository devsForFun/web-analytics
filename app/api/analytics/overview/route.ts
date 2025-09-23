import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

function getSinceIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export async function GET() {
	try {
    let supabase;
    try {
      supabase = await createClient();
    } catch (e) {
      console.error('Supabase not configured. Returning empty analytics.', e);
      const empty = { uniqueVisitors: 0, pageViews: 0, topPages: [] as Array<{ pathname: string; count: number }>, };
      return NextResponse.json(empty, { status: 200 });
    }
    const siteId = process.env.ANALYTICS_SITE_ID || 'jitendra-tech';
    const sinceIso = getSinceIso(30);

    // Page views
    const [{ count, error: pvError }, visitorsResult, pagesResult] = await Promise.all([
      supabase.from('pageviews').select('*', { count: 'exact', head: true }).eq('website_id', siteId).gte('created_at', sinceIso),
      supabase.from('pageviews').select('user_agent,country').eq('website_id', siteId).gte('created_at', sinceIso),
      supabase.from('pageviews').select('pathname').eq('website_id', siteId).gte('created_at', sinceIso),
    ]);
    if (pvError) throw pvError;
    const pageViews = count ?? 0;

    // Unique visitors
    if (visitorsResult.error) throw visitorsResult.error;
    const uniqueSet = new Set<string>();
    for (const row of visitorsResult.data ?? []) {
      uniqueSet.add(`${row.user_agent ?? ''}|${row.country ?? ''}`);
    }
    const uniqueVisitors = uniqueSet.size;

    // Top pages
    if (pagesResult.error) throw pagesResult.error;
    const counts = new Map<string, number>();
    for (const row of pagesResult.data ?? []) {
      const key = row.pathname ?? '';
      if (!key) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const topPages = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([pathname, count]) => ({ pathname, count }));

    const data = { uniqueVisitors, pageViews, topPages };
		return NextResponse.json(data, { status: 200 });
	} catch (error) {
		console.error('Failed to fetch analytics overview:', error);
		// On failure, return safe defaults so the dashboard still renders
		const fallback = { uniqueVisitors: 0, pageViews: 0, topPages: [] as Array<{ pathname: string; count: number }>, };
		return NextResponse.json(fallback, { status: 200 });
	}
}


