import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const revalidate = 300; // Revalidate data every 5 minutes

export default async function DashboardPage() {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://jitendra.tech' : 'http://localhost:3000');
  const res = await fetch(`${baseUrl}/api/analytics/overview`, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to load analytics overview');
  }
  const data = (await res.json()) as {
    uniqueVisitors: number;
    pageViews: number;
    topPages: Array<{ pathname: string; count: number }>;
  };

  return (
    <main className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Analytics Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Unique Visitors (30d)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.uniqueVisitors}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Page Views (30d)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.pageViews}</div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">Top Pages</h2>
        <div className="rounded-md border">
          <div className="grid grid-cols-2 gap-2 p-3 font-medium">
            <div>Pathname</div>
            <div className="text-right">Views</div>
          </div>
          {data.topPages.map((p) => (
            <div key={p.pathname} className="grid grid-cols-2 gap-2 p-3 border-t">
              <div className="truncate">{p.pathname}</div>
              <div className="text-right">{p.count}</div>
            </div>
          ))}
          {data.topPages.length === 0 && <div className="p-3 text-sm text-muted-foreground">No data</div>}
        </div>
      </div>
    </main>
  );
}
