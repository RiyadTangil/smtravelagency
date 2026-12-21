import enMessages from './en.messages.json';
import bnMessages from './bn.messages.json';

export type Locale = 'bn' | 'en';

export function getDictionary(locale: Locale): Record<string, any> {
  return locale === 'en' ? enMessages : bnMessages;
}

export function localePrefix(locale: Locale): string {
  return locale === 'en' ? '/en' : '';
}
