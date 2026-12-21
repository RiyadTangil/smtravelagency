import mongoose, { Schema } from 'mongoose';

const SiteSettingsSchema = new Schema(
  {
    key: { type: String, default: 'global', unique: true, index: true },
    brand: {
      bn: { type: String, default: 'ভবঘুরে হলিডেজ' },
      en: { type: String, default: 'Bhabaghure Holidays' },
    },
    companyName: {
      bn: { type: String, default: 'ভবঘুরে হলিডেজ এভিয়েশন' },
      en: { type: String, default: 'Bhabaghure Holidays Aviation' },
    },
    address: {
      bn: {
        type: String,
        default: 'আমেনা ভিলা, ২১৩/৫, লিফট-০৮, ফ্ল্যাট-৮সি, ৬০ ফিট রোড, আগারগাঁও, ঢাকা ১২০৭',
      },
      en: {
        type: String,
        default: 'AMENA VILLA, 213/5, Lift-08, Flat-8C, 60 Feet Road, Agargaon, Dhaka 1207',
      },
    },
    civilAviationNo: { type: String, default: '0017318' },
    contact: {
      email: { type: String, default: 'bhabaghureinfo@gmail.com' },
      phone: { type: String, default: '+8801743939300' },
      phoneAlt: { type: String, default: '+8801613939200' },
      whatsapp: { type: String, default: '+8801743939300' },
      website: { type: String, default: 'https://bhabaghure.com.bd' },
      facebook: { type: String, default: 'https://www.facebook.com/bhabaghureholidays' },
      instagram: { type: String, default: 'https://www.instagram.com/bhabaghureholidays' },
      youtube: { type: String, default: 'https://www.youtube.com/@bhabaghureholidays' },
    },
    hours: {
      opens: { type: Number, default: 11 },
      closes: { type: Number, default: 19 },
    },
    hero: {
      videoUrl: {
        type: String,
        default: 'https://api.bhabaghure.com.bd/storage/hero/BYakrzdafQUtzBJ7Ef772s4eqbvNYUmR.webm',
      },
      posterUrl: {
        type: String,
        default: 'https://api.bhabaghure.com.bd/storage/hero/gWuOG91BTPhGw7xvfEz2lHBkwknbr1AO.jpg',
      },
    },
    logos: {
      logoUrl: { type: String, default: '/brand/logo-wordmark.png' },
      logoLightUrl: { type: String, default: '/brand/logo-wordmark-light.png' },
      iconUrl: { type: String, default: '/brand/icon.png' },
    },
    payments: {
      bankName: { type: String, default: 'The City Bank PLC' },
      bankAccountType: { type: String, default: 'NPSB / BEFTN' },
      bankBranch: { type: String, default: 'Agargaon Branch' },
      bankRoutingNumber: { type: String, default: '225260190' },
      bankAccountName: { type: String, default: 'BHABAGHURE HOLIDAYS AVIATION' },
      bankAccountNumber: { type: String, default: '1404265419001' },
      bKashNumber: { type: String, default: '01743939300' },
      bKashAccountType: { type: String, default: 'Personal / Send Money' },
      bKashChargePercent: { type: Number, default: 1.85 },
      sslCommerzUrl: { type: String, default: '' },
      onlinePaymentChargePercent: { type: Number, default: 0 },
    },
    features: {
      blog: { type: Boolean, default: true },
      team: { type: Boolean, default: true },
      reviews: { type: Boolean, default: true },
      gallery: { type: Boolean, default: true },
      visas: { type: Boolean, default: true },
      creator: { type: Boolean, default: true },
      partners: { type: Boolean, default: true },
      offers: { type: Boolean, default: true },
      tourPhotos: { type: Boolean, default: true },
      newsletter: { type: Boolean, default: true },
    },
    ga4MeasurementId: { type: String, default: '' },
  },
  { timestamps: true, strict: false }
);

export const SiteSettingsModel: mongoose.Model<Record<string, any>> =
  (mongoose.models.SiteSettings || mongoose.model('SiteSettings', SiteSettingsSchema)) as unknown as mongoose.Model<Record<string, any>>;
