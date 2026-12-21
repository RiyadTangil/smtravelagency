import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const locale = body?.locale === 'bn' ? 'bn' : 'en';
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const lastUser = [...messages].reverse().find((m: any) => m?.role === 'user')?.content || '';
    const q = String(lastUser).toLowerCase();

    let reply = '';
    if (locale === 'bn') {
      if (q.includes('নেপাল') || q.includes('nepal') || q.includes('মুস্তাং') || q.includes('mustang')) {
        reply =
          'আমাদের নেপাল গ্রুপ ট্যুর জনপ্রতি ৪৯,৯৯৯ টাকা থেকে শুরু (বিমান টিকেট, হোটেল ও গাইডসহ) এবং মুস্তাং অ্যাডভেঞ্চার গ্রুপ ট্যুর (১৬–২২ মে ২০২৬) জনপ্রতি ৭৬,০০০ টাকা। বুকিংয়ের জন্য WhatsApp করুন: 01674-270299।';
      } else if (q.includes('ওমরাহ') || q.includes('umrah')) {
        reply =
          'আমাদের ওমরাহ গ্রুপ প্যাকেজ (১৪ দিন) জনপ্রতি ১,৩৫,০০০ টাকা থেকে শুরু — রিটার্ন এয়ার টিকেট, ভিসা, মক্কা ও মদিনার হোটেল এবং অভিজ্ঞ মুয়াল্লিমসহ।';
      } else if (q.includes('ভিসা') || q.includes('visa')) {
        reply =
          'আমরা থাইল্যান্ড (৬,৫০০ টাকা), মালয়েশিয়া (৭,৫০০ টাকা), সিঙ্গাপুর, শ্রীলঙ্কা, মালদ্বীপ ও কম্বোডিয়ার ভিসা প্রসেসিং করে থাকি। বিস্তারিত জানতে আমাদের ভিসা ডেস্ক সেকশন দেখুন।';
      } else {
        reply =
          'ধন্যবাদ আপনার প্রশ্নের জন্য! আমাদের নেপাল, কাশ্মীর, ওমরাহ, থাইল্যান্ড ও মালয়েশিয়া ট্যুর বা ভিসা সম্পর্কে বিস্তারিত জানতে সরাসরি WhatsApp করুন: 01674-270299 অথবা আমাদের উত্তরা অফিসে চলে আসুন।';
      }
    } else {
      if (q.includes('nepal') || q.includes('mustang')) {
        reply =
          'Our Kathmandu–Pokhara–Nagarkot group tour starts from BDT 49,999 per person (flights, hotels & host included), and our Mustang Adventure Group Tour (May 16–22, 2026) is BDT 76,000 per person. Message us on WhatsApp at +880 1674-270299 to reserve your seat!';
      } else if (q.includes('umrah')) {
        reply =
          'Our 14-day Umrah Group Package starts from BDT 135,000 per person including return flights, Umrah visa, hotels near Haramain, Ziyarah transport and an experienced Bangla-speaking Muallim.';
      } else if (q.includes('visa')) {
        reply =
          'We process tourist & e-visas for Thailand (from BDT 6,500), Malaysia (BDT 7,500), Singapore, Sri Lanka, Maldives, Cambodia and more. Check our Visa Desk section or message us on WhatsApp for checklist support!';
      } else {
        reply =
          'Thank you for reaching out! We host fixed-date group tours and custom family holidays to Nepal, Kashmir, Umrah, Thailand, Malaysia & Maldives. Feel free to ask about any specific package or message us on WhatsApp at +880 1674-270299.';
      }
    }

    return NextResponse.json({ ok: true, data: { reply } });
  } catch (err: any) {
    return NextResponse.json({ error: { message: err.message || 'Chat error' } }, { status: 500 });
  }
}
