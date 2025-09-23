import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
	const { websiteId, hostname, pathname, referrer, userAgent } = await request.json();

	// Vercel provides geo-ip information in headers
	const country = request.headers.get('x-vercel-ip-country') || 'unknown';

	if (!websiteId || !hostname || !pathname) {
		return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
	}

	try {
		const supabase = await createClient();
		const { error } = await supabase
			.from('pageviews')
			.insert({
				website_id: websiteId,
				hostname,
				pathname,
				referrer,
				user_agent: userAgent,
				country,
			});

		if (error) {
			console.error('Failed to insert pageview:', error);
			return NextResponse.json({ message: 'Database insert failed' }, { status: 500 });
		}

		return NextResponse.json(
			{ message: 'Success' },
			{
				status: 200,
				headers: {
					'Access-Control-Allow-Origin': '*', // Be more specific in production!
					'Access-Control-Allow-Methods': 'POST, OPTIONS',
					'Access-Control-Allow-Headers': 'Content-Type',
				},
			},
		);
	} catch (error) {
		console.error('Failed to insert pageview:', error);
		return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
	}
}

// Add an OPTIONS method for CORS preflight requests
export async function OPTIONS() {
	return new NextResponse(null, {
		status: 204,
		headers: {
			'Access-Control-Allow-Origin': process.env.NODE_ENV === 'production' ? 'https://jitendra.tech' : '*',
			'Access-Control-Allow-Methods': 'POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		},
	});
}


