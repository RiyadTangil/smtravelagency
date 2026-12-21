import { NextRequest, NextResponse } from 'next/server';
import { getSiteData } from '@/lib/site-data';
import { buildBrandedPdf } from '@/lib/pdf-generator';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { siteContent } = await getSiteData('en');
  const pkg = (siteContent.packages || []).find((p: any) => p.slug === slug);

  if (!pkg) {
    return NextResponse.json({ error: 'Package not found' }, { status: 404 });
  }

  const nights = pkg.nights ?? pkg.durationNights ?? 5;
  const days = pkg.durationDays ?? 6;
  const price = pkg.listPrice || pkg.price || pkg.regularPrice || 0;

  const pdfBytes = await buildBrandedPdf({
    docType: 'Tour Brochure',
    title: pkg.title,
    subtitle: pkg.summary || `${pkg.destinationLabel || 'International'} Tour Package`,
    metaRows: [
      ['Package Code', pkg.code || pkg.slug],
      ['Destination', pkg.destinationLabel || 'International'],
      ['Duration', `${days} Days / ${nights} Nights`],
      ['Starting Price', `BDT ${price.toLocaleString('en-IN')} per person`],
      ['Air Ticket', pkg.includesAirfare || pkg.includesAir ? 'Included' : 'Land Package Only'],
    ],
    sections: [
      {
        heading: 'Day-by-Day Itinerary',
        lines: (pkg.itinerary || []).map(
          (d: any) => `Day ${d.day}: ${d.title || ''} — ${d.body || ''}`
        ),
      },
      {
        heading: 'What Is Included',
        lines: (pkg.includes || []).map((i: string) => `+ ${i}`),
      },
      {
        heading: 'What Is Not Included',
        lines: (pkg.excludes || []).map((e: string) => `- ${e}`),
      },
    ],
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="bhabaghure-package-${slug}.pdf"`,
    },
  });
}
