import { NextRequest, NextResponse } from 'next/server';
import { getSiteData } from '@/lib/site-data';
import { buildBrandedPdf } from '@/lib/pdf-generator';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const { siteContent } = await getSiteData('en');
  const visa = (siteContent.visas || []).find((v: any) => v.slug === slug);

  if (!visa) {
    return NextResponse.json({ error: 'Visa service not found' }, { status: 404 });
  }

  const reqSections =
    Array.isArray(visa.requirementGroups) && visa.requirementGroups.length > 0
      ? visa.requirementGroups.map((g: any) => ({
          heading: g.heading || 'Required Documents',
          lines: (g.items || []).map((item: string, idx: number) => `${idx + 1}. ${item}`),
        }))
      : [
          {
            heading: 'Required Documents Checklist',
            lines: (visa.requirements || []).map(
              (item: string, idx: number) => `${idx + 1}. ${item}`
            ),
          },
        ];

  const pdfBytes = await buildBrandedPdf({
    docType: 'Visa Checklist',
    title: `${visa.country || visa.countryName} - ${visa.visaType}`,
    subtitle: 'Official Document Requirements & Processing Guide',
    metaRows: [
      ['Country', `${visa.country || visa.countryName} (${visa.countryCode || visa.flag || ''})`],
      ['Visa Category', visa.visaType],
      ['Fee', visa.price ? `BDT ${Number(visa.price).toLocaleString('en-IN')} per person` : 'On Request'],
      ['Processing Time', visa.processing || visa.processingTime || 'Contact Visa Desk'],
    ],
    sections: reqSections,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="bhabaghure-visa-${slug}.pdf"`,
    },
  });
}
