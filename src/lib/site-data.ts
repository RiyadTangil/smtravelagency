import enData from '@/data/en.json';
import bnData from '@/data/bn.json';
import { getDictionary, type Locale } from '@/i18n/get-dictionary';
import { connectToDatabase } from './mongodb';
import { hashPassword } from './crypto';
import {
  SiteSettingsModel,
  PackageModel,
  DepartureModel,
  VisaModel,
  TeamMemberModel,
  PartnerModel,
  FaqModel,
  BlogPostModel,
  ReviewModel,
  OfferModel,
  CouponModel,
  AdminUserModel,
  SiteContentSnapshotModel,
} from '@/models';

export type { Locale };

let seeded = false;

export async function ensureSeeded() {
  if (seeded) return;
  const conn = await connectToDatabase();
  if (!conn) return;

  try {
    // 1. Seed default Admin account
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@bhabaghure.com.bd').toLowerCase();
    const adminPass = process.env.ADMIN_PASSWORD || 'Admin@2026';
    const existingAdmin = await AdminUserModel.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await AdminUserModel.create({
        email: adminEmail,
        passwordHash: hashPassword(adminPass),
        name: 'Shishir Debnath (Super Admin)',
        role: 'super_admin',
        active: true,
      });
    }

    // 2. Seed global SiteSettings
    const settingsCount = await SiteSettingsModel.countDocuments();
    if (settingsCount === 0) {
      await SiteSettingsModel.create({ key: 'global' });
    }

    // 3. Seed Packages, Departures, Visas, Team, Partners, Offers, FAQs, Blog, Reviews, Coupons
    const pkgCount = await PackageModel.countDocuments();
    if (pkgCount === 0) {
      const enPkgs = (enData.siteContent.packages || []).map((p: any) => ({ ...p, locale: 'en' }));
      const bnPkgs = (bnData.siteContent.packages || []).map((p: any) => ({ ...p, locale: 'bn' }));
      if (enPkgs.length + bnPkgs.length > 0) {
        await PackageModel.insertMany([...enPkgs, ...bnPkgs]);
      }

      const enDeps = (enData.siteContent.departures || []).map((d: any) => ({ ...d, locale: 'en' }));
      const bnDeps = (bnData.siteContent.departures || []).map((d: any) => ({ ...d, locale: 'bn' }));
      if (enDeps.length + bnDeps.length > 0) {
        await DepartureModel.insertMany([...enDeps, ...bnDeps]);
      }

      const enVisas = (enData.siteContent.visas || []).map((v: any) => ({ ...v, locale: 'en' }));
      const bnVisas = (bnData.siteContent.visas || []).map((v: any) => ({ ...v, locale: 'bn' }));
      if (enVisas.length + bnVisas.length > 0) {
        await VisaModel.insertMany([...enVisas, ...bnVisas]);
      }

      const enTeam = (enData.siteContent.team || []).map((t: any, i: number) => ({
        ...t,
        locale: 'en',
        sortOrder: i,
      }));
      const bnTeam = (bnData.siteContent.team || []).map((t: any, i: number) => ({
        ...t,
        locale: 'bn',
        sortOrder: i,
      }));
      if (enTeam.length + bnTeam.length > 0) {
        await TeamMemberModel.insertMany([...enTeam, ...bnTeam]);
      }

      const partners = (enData.siteContent.partners || []).map((p: any, i: number) => ({
        key: p.key || p.name,
        name: p.name,
        fullName: p.fullName || '',
        url: p.url || '',
        logoUrl: p.logo?.url || p.logoUrl || '',
        logo: p.logo || null,
        sortOrder: i,
        active: true,
      }));
      if (partners.length > 0) {
        await PartnerModel.insertMany(partners);
      }

      const offers = (enData.siteContent.offers || []).map((o: any, i: number) => ({
        ...o,
        imageUrl: o.image?.url || o.imageUrl || '',
        locale: 'all',
        sortOrder: i,
        active: true,
      }));
      if (offers.length > 0) {
        await OfferModel.insertMany(offers);
      }

      await CouponModel.insertMany([
        { code: 'TRAVEL10', discountType: 'percent', value: 10, maxDiscount: 5000, minBookingAmount: 20000, active: true },
        { code: 'BHABAGHURE5', discountType: 'percent', value: 5, maxDiscount: 3000, minBookingAmount: 10000, active: true },
        { code: 'MUSTANG2000', discountType: 'fixed', value: 2000, maxDiscount: 2000, minBookingAmount: 50000, active: true },
      ]);

      await SiteContentSnapshotModel.findOneAndUpdate(
        { locale: 'en' },
        { locale: 'en', payload: enData.siteContent },
        { upsert: true }
      );
      await SiteContentSnapshotModel.findOneAndUpdate(
        { locale: 'bn' },
        { locale: 'bn', payload: bnData.siteContent },
        { upsert: true }
      );
    }

    const revCount = await ReviewModel.countDocuments();
    if (revCount === 0) {
      const reviews = (enData.siteContent.reviews || []).map((r: any) => ({
        ...r,
        name: r.reviewerName || r.name || 'Traveller',
        text: r.quote || r.text || '',
        locale: 'all',
        approved: true,
      }));
      if (reviews.length > 0) await ReviewModel.insertMany(reviews);
    }

    const blogCount = await BlogPostModel.countDocuments();
    if (blogCount === 0) {
      await BlogPostModel.insertMany([
        {
          locale: 'en',
          slug: 'nepal-mustang-valley-guide-from-bangladesh',
          title: 'Complete Guide to Visiting Mustang Valley, Nepal from Bangladesh',
          category: 'Nepal Guide',
          excerpt: 'Permits, Pokhara-Jomsom road conditions, altitude tips, and budget breakdown for Bangladeshi travellers.',
          bodyHtml:
            '<p>Mustang Valley sits behind the Annapurna and Dhaulagiri ranges in rain-shadow desert terrain. Bangladeshi passport holders receive a free on-arrival visa at Tribhuvan International Airport, while Upper/Lower Mustang ACAP permits are arranged in advance by our Kathmandu desk.</p><h2>Best Months & Packing</h2><p>October to December and March to May offer crystal-clear Himalayan views. Pack layered thermals, windproof outer shells, lip balm, and comfortable trekking shoes.</p>',
          coverUrl:
            'https://api.bhabaghure.com.bd/storage/media/2026/09/65fe2899-b839-455c-b18f-ee7f2469db57-card.webp',
          readingMinutes: 4,
          published: true,
        },
        {
          locale: 'bn',
          slug: 'nepal-mustang-valley-guide-from-bangladesh',
          title: 'বাংলাদেশ থেকে নেপালের মুস্তাং ভ্যালি ভ্রমণের সম্পূর্ণ গাইড',
          category: 'নেপাল গাইড',
          excerpt: 'পারমিট, পোখারা-জোমসম রুট, উচ্চতাজনিত সতর্কতা এবং খরচের বিস্তারিত হিসাব।',
          bodyHtml:
            '<p>অন্নপূর্ণা ও ধৌলাগিরি পর্বতমালার আড়ালে অবস্থিত মুস্তাং ভ্যালি। বাংলাদেশি পাসপোর্টধারীদের জন্য কাঠমান্ডু বিমানবন্দরে অন-অ্যারাইভাল ভিসা সুবিধা রয়েছে এবং ACAP পারমিট আমাদের টিম আগে থেকেই সম্পন্ন করে।</p><h2>সেরা সময় ও প্রস্তুতি</h2><p>অক্টোবর থেকে ডিসেম্বর এবং মার্চ থেকে মে মুস্তাং ভ্রমণের সেরা সময়। পর্যাপ্ত গরম কাপড়, উইন্ডপ্রুফ জ্যাকেট ও আরামদায়ক জুতা সঙ্গে রাখুন।</p>',
          coverUrl:
            'https://api.bhabaghure.com.bd/storage/media/2026/09/65fe2899-b839-455c-b18f-ee7f2469db57-card.webp',
          readingMinutes: 4,
          published: true,
        },
      ]);
    }

    seeded = true;
  } catch (err) {
    console.warn('Database auto-seed warning:', err);
  }
}

const stripMongoMeta = (doc: any) => {
  const { _id, __v, createdAt, updatedAt, ...rest } = doc;
  return { id: doc.id || String(_id), ...rest };
};

export async function getSiteData(locale: Locale) {
  const raw = locale === 'en' ? enData : bnData;
  const messages = getDictionary(locale);
  const siteContent = JSON.parse(JSON.stringify(raw.siteContent));

  // Normalize faqs & marquee from messages if absent in siteContent
  if (!siteContent.faqs && Array.isArray(messages.faq?.items)) {
    siteContent.faqs = messages.faq.items;
  }
  if (!siteContent.marquee && Array.isArray(messages.marquee?.items)) {
    siteContent.marquee = messages.marquee.items;
  }
  if (!siteContent.services && Array.isArray(messages.services?.items)) {
    siteContent.services = messages.services.items;
  }

  const conn = await connectToDatabase();
  if (conn) {
    await ensureSeeded();
    try {
      const [
        dbSettings,
        dbPackages,
        dbDepartures,
        dbVisas,
        dbTeam,
        dbPartners,
        dbOffers,
        dbFaqs,
        dbPosts,
        dbReviews,
      ] = await Promise.all([
        SiteSettingsModel.findOne({ key: 'global' }).lean(),
        PackageModel.find({ locale, active: { $ne: false } }).lean(),
        DepartureModel.find({ locale: { $in: [locale, 'all'] }, active: { $ne: false } }).lean(),
        VisaModel.find({ locale, active: { $ne: false } }).lean(),
        TeamMemberModel.find({ locale, active: { $ne: false } }).sort({ sortOrder: 1 }).lean(),
        PartnerModel.find({ active: { $ne: false } }).sort({ sortOrder: 1 }).lean(),
        OfferModel.find({ active: { $ne: false } }).sort({ sortOrder: 1 }).lean(),
        FaqModel.find({ locale, active: { $ne: false } }).sort({ sortOrder: 1 }).lean(),
        BlogPostModel.find({ locale, published: true }).sort({ publishedAt: -1 }).lean(),
        ReviewModel.find({ approved: true }).sort({ createdAt: -1 }).lean(),
      ]);

      if (dbSettings) {
        siteContent.settings = {
          ...siteContent.settings,
          ...stripMongoMeta(dbSettings),
          brand: dbSettings.brand?.[locale] || siteContent.settings?.brand,
          companyName: dbSettings.companyName?.[locale] || siteContent.settings?.companyName,
          address: dbSettings.address?.[locale] || siteContent.settings?.address,
        };
      }
      if (dbPackages?.length) siteContent.packages = dbPackages.map(stripMongoMeta);
      if (dbDepartures?.length) siteContent.departures = dbDepartures.map(stripMongoMeta);
      if (dbVisas?.length) siteContent.visas = dbVisas.map(stripMongoMeta);
      if (dbTeam?.length) siteContent.team = dbTeam.map(stripMongoMeta);
      if (dbPartners?.length) siteContent.partners = dbPartners.map(stripMongoMeta);
      if (dbOffers?.length) siteContent.offers = dbOffers.map(stripMongoMeta);
      if (dbFaqs?.length) siteContent.faqs = dbFaqs.map(stripMongoMeta);
      if (dbPosts?.length) siteContent.posts = dbPosts.map(stripMongoMeta);
      if (dbReviews?.length) {
        siteContent.reviews = dbReviews.map((r: any) => ({
          id: r.id || String(r._id),
          reviewerName: r.reviewerName || r.name || 'Traveller',
          quote: r.quote || r.text || '',
          tripLabel: r.tripLabel || r.trip || '',
          packageSlug: r.packageSlug || '',
          rating: r.rating || 5,
          verified: r.verified ?? false,
          photos: r.photos || [],
        }));
      }
    } catch {
      // Seamless static fallback
    }
  }

  return { locale, messages, siteContent };
}
