'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, InputField, Modal, Tabs, TextareaField } from '@/components/ui';
import { adminFetch } from '../admin-api';

type CmsTab = 'reviews' | 'offers' | 'team' | 'partners' | 'faqs' | 'blog';

export function CmsReviewsPanel({ onMutate }: { onMutate: () => void }) {
  const [tab, setTab] = useState<CmsTab>('reviews');
  const [data, setData] = useState<Record<string, any[]>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, any>>({});

  const load = useCallback(() => {
    adminFetch('/api/v1/admin/cms')
      .then((res) => setData(res))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleReview = async (rev: any) => {
    await adminFetch('/api/v1/admin/cms', {
      method: 'PATCH',
      body: JSON.stringify({ entity: 'reviews', id: rev._id, data: { approved: !rev.approved, verified: true } }),
    });
    load();
    onMutate();
  };

  const removeItem = async (entity: CmsTab, id: string) => {
    if (!window.confirm('Delete item?')) return;
    await adminFetch(`/api/v1/admin/cms?entity=${entity}&id=${id}`, { method: 'DELETE' });
    load();
    onMutate();
  };

  const createItem = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminFetch('/api/v1/admin/cms', {
      method: 'POST',
      body: JSON.stringify({ entity: tab, data: { locale: 'en', ...draft } }),
    });
    setCreateOpen(false);
    setDraft({});
    load();
  };

  const list = data[tab] || [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs
          items={[
            { key: 'reviews', label: 'Reviews', badge: data.reviews?.length || 0 },
            { key: 'offers', label: 'Offer Banners', badge: data.offers?.length || 0 },
            { key: 'team', label: 'Team', badge: data.team?.length || 0 },
            { key: 'partners', label: 'Airlines', badge: data.partners?.length || 0 },
            { key: 'faqs', label: 'FAQs', badge: data.faqs?.length || 0 },
            { key: 'blog', label: 'Blog Posts', badge: data.blog?.length || 0 },
          ]}
          activeKey={tab}
          onChange={setTab}
        />
        {tab !== 'reviews' && (
          <Button variant="cta" size="xs" onClick={() => { setDraft({}); setCreateOpen(true); }}>
            + Add {tab}
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {list.map((item: any) => (
          <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 rounded-14 border border-hairline bg-white p-3.5 text-13.5">
            <div className="max-w-2xl">
              {tab === 'reviews' && (
                <>
                  <strong>{item.reviewerName || item.name}</strong> · {'★'.repeat(item.rating || 5)} ({item.tripLabel})
                  <div className="line-clamp-2 text-12.5 text-muted">{item.quote || item.text}</div>
                </>
              )}
              {tab === 'offers' && <strong>{item.title || item.imageUrl}</strong>}
              {tab === 'team' && <strong>{item.name} — {item.role} ({item.locale})</strong>}
              {tab === 'partners' && <strong>{item.name} ({item.url})</strong>}
              {tab === 'faqs' && <strong>{item.q}</strong>}
              {tab === 'blog' && <strong>{item.title} ({item.locale} · /{item.slug})</strong>}
            </div>
            <div className="flex items-center gap-2">
              {tab === 'reviews' && (
                <>
                  <Badge tone={item.approved ? 'greenTint' : 'orangeTint'}>
                    {item.approved ? 'Published' : 'Pending'}
                  </Badge>
                  <Button variant="outlineBlue" size="xs" onClick={() => toggleReview(item)}>
                    {item.approved ? 'Hide' : 'Approve'}
                  </Button>
                </>
              )}
              <Button variant="danger" size="xs" onClick={() => removeItem(tab, item._id)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title={`Add ${tab}`}>
        <form onSubmit={createItem} className="flex flex-col gap-3">
          {tab === 'offers' && (
            <>
              <InputField label="Banner Title" required onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <InputField label="Image URL" required onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} />
              <InputField label="Target Link (optional)" onChange={(e) => setDraft({ ...draft, linkUrl: e.target.value })} />
            </>
          )}
          {tab === 'team' && (
            <>
              <InputField label="Staff Code" required placeholder="BGH009" onChange={(e) => setDraft({ ...draft, code: e.target.value })} />
              <InputField label="Name" required onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <InputField label="Role" required onChange={(e) => setDraft({ ...draft, role: e.target.value })} />
              <InputField label="Photo URL" required onChange={(e) => setDraft({ ...draft, photoUrl: e.target.value })} />
            </>
          )}
          {tab === 'partners' && (
            <>
              <InputField label="Airline Name" required onChange={(e) => setDraft({ ...draft, key: e.target.value.toLowerCase(), name: e.target.value })} />
              <InputField label="Logo URL" required onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })} />
              <InputField label="Website URL" onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
            </>
          )}
          {tab === 'faqs' && (
            <>
              <InputField label="Question" required onChange={(e) => setDraft({ ...draft, q: e.target.value })} />
              <TextareaField label="Answer" rows={3} required onChange={(e) => setDraft({ ...draft, a: e.target.value })} />
            </>
          )}
          {tab === 'blog' && (
            <>
              <InputField label="Title" required onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <InputField label="Slug" required onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
              <InputField label="Cover Image URL" onChange={(e) => setDraft({ ...draft, coverUrl: e.target.value })} />
              <TextareaField label="Excerpt" rows={2} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} />
              <TextareaField label="HTML Body" rows={4} onChange={(e) => setDraft({ ...draft, bodyHtml: e.target.value })} />
            </>
          )}
          <Button type="submit" variant="cta">Create</Button>
        </form>
      </Modal>
    </div>
  );
}
