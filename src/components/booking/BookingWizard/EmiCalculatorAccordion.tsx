'use client';

import React, { useState } from 'react';
import { useSite } from '@/context/SiteContext';
import { formatBdt, toBanglaDigits } from '@/lib/format';

export function EmiCalculatorAccordion({ totalAmount }: { totalAmount: number }) {
  const { locale, messages, siteContent } = useSite();
  const bMsg = messages.booking || {};
  const emiCfg = siteContent.pricing?.emi || {};
  const groups: any[] = emiCfg.groups || emiCfg.banks || [];

  const [open, setOpen] = useState(false);
  const [groupIdx, setGroupIdx] = useState(0);

  if (!groups.length || totalAmount < (emiCfg.minAmount || 5000)) return null;

  const current = groups[groupIdx] || groups[0];
  const fmt = (n: number) => (locale === 'bn' ? toBanglaDigits(n) : String(n));

  return (
    <div className="rounded-14 border border-hairline bg-paper-soft p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-13 font-semibold text-ink">
          💳{' '}
          {(bMsg.emi?.from || 'From about {amount} a month on a credit card').replace(
            '{amount}',
            formatBdt(Math.round(totalAmount / 12), locale)
          )}
        </span>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="cursor-pointer border-0 bg-transparent p-0 text-13 font-bold text-blue hover:text-orange"
        >
          {open ? bMsg.emi?.hide || 'Hide EMI options' : bMsg.emi?.show || 'See EMI options'}
        </button>
      </div>

      {open && current && (
        <div className="mt-3 flex flex-col gap-3 border-t border-hairline pt-3">
          <select
            value={groupIdx}
            onChange={(e) => setGroupIdx(Number(e.target.value))}
            className="rounded-8 border border-input bg-white px-3 py-2 text-13.5 text-ink"
          >
            {groups.map((g: any, i: number) => (
              <option key={g.key || i} value={i}>
                {g.name?.[locale] || (locale === 'bn' ? g.nameBn || g.nameEn : g.nameEn) || g.key}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(current.tenures || []).map((t: any) => {
              const pct = t.percent ?? t.totalChargePercent ?? 0;
              const withCharge = Math.round(totalAmount * (1 + pct / 100));
              const monthly = Math.round(withCharge / t.months);
              return (
                <div key={t.months} className="rounded-10 border border-hairline bg-white p-2.5 text-12">
                  <strong className="block text-ink">{fmt(t.months)} mo</strong>
                  <span className="font-display text-13.5 font-extrabold text-orange-deep">
                    {formatBdt(monthly, locale)}/m
                  </span>
                  <span className="block text-11 text-muted">+{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
