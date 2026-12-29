'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Globe, Lock, Plus, Trash2 } from 'lucide-react';
import { useVault } from '@/context/VaultContext';

export default function CollectionsPage() {
  const { collections, memes, createCollection, deleteCollection, toggleCollectionPrivacy, openLightbox } = useVault();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Give your collection a name.');
      return;
    }
    createCollection(name, description, isPublic);
    setName('');
    setDescription('');
    setIsPublic(true);
    setError(null);
    setShowForm(false);
  };

  return (
    <div className="container pt-[var(--space-2xl)] pb-[var(--space-3xl)]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-[var(--space-lg)]">
        <div className="max-w-[42rem]">
          <h1 className="headline-display" style={{ fontSize: 'var(--text-display-s)' }}>
            Curated <span className="headline-italic-accent">collections.</span>
          </h1>
          <p className="mt-[12px] text-[var(--text-lead)]" style={{ color: 'var(--color-muted)' }}>
            Named boards for late-night deploys, Sunday finds, and private drafts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="btn-primary w-fit"
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          New collection
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mt-[var(--space-xl)] p-[var(--space-xl)] max-w-[540px] flex flex-col gap-[var(--space-md)]"
          style={{ backgroundColor: 'var(--color-paper-2)' }}
          noValidate
        >
          <div className="flex flex-col gap-[var(--space-xs)]">
            <label htmlFor="col-name" className="text-[var(--text-sm)] font-medium" style={{ color: 'var(--color-muted)' }}>
              Collection name
            </label>
            <input
              id="col-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Weekend archive"
              className="vault-input"
              required
            />
          </div>

          <div className="flex flex-col gap-[var(--space-xs)]">
            <label htmlFor="col-desc" className="text-[var(--text-sm)] font-medium" style={{ color: 'var(--color-muted)' }}>
              Description
            </label>
            <input
              id="col-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What belongs on this board"
              className="vault-input"
            />
          </div>

          <label className="inline-flex items-center gap-[var(--space-sm)] text-[var(--text-sm)] cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={!isPublic}
              onChange={(e) => setIsPublic(!e.target.checked)}
              className="w-[18px] h-[18px]"
              style={{ accentColor: 'var(--color-mark)' }}
            />
            <Lock size={15} strokeWidth={1.75} style={{ color: 'var(--color-muted)' }} aria-hidden="true" />
            <span>Keep this collection private</span>
          </label>

          {error && (
            <p role="alert" className="text-[var(--text-sm)]" style={{ color: 'var(--color-error)' }}>
              {error}
            </p>
          )}

          <div className="flex items-center gap-[var(--space-md)]">
            <button type="submit" className="btn-primary">
              Create collection
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-[var(--space-2xl)] grid grid-cols-1 md:grid-cols-2 gap-[var(--space-xl)]">
        {collections.map((col) => {
          const items = col.memeIds
            .map((id) => memes.find((m) => m.id === id))
            .filter((m): m is NonNullable<typeof m> => Boolean(m));

          return (
            <article
              key={col.id}
              className="rounded-[var(--radius-card)] p-[24px] flex flex-col gap-[16px]"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-rule)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-start justify-between gap-[var(--space-md)]">
                <div>
                  <h2 style={{ fontSize: 'var(--text-xl)' }}>{col.name}</h2>
                  <p className="mt-[var(--space-2xs)] text-[var(--text-sm)]" style={{ color: 'var(--color-muted)' }}>
                    {col.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCollectionPrivacy(col.id)}
                  className="filter-chip min-h-[36px] text-[var(--text-xs)] gap-[6px]"
                  style={{ backgroundColor: 'var(--color-paper)' }}
                  aria-label={`Toggle visibility for ${col.name}`}
                >
                  {col.isPublic ? (
                    <>
                      <Globe size={13} strokeWidth={1.75} aria-hidden="true" />
                      Public
                    </>
                  ) : (
                    <>
                      <Lock size={13} strokeWidth={1.75} aria-hidden="true" />
                      Private
                    </>
                  )}
                </button>
              </div>

              {items.length > 0 ? (
                <div className="grid grid-cols-3 gap-[var(--space-sm)]">
                  {items.slice(0, 3).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => openLightbox(m.id, items)}
                      className="overflow-hidden aspect-[4/5] p-0 border-0 cursor-pointer bg-transparent"
                      aria-label={`Open ${m.title}`}
                    >
                      <img
                        src={m.imageUrl}
                        alt={m.altText}
                        width={m.width}
                        height={m.height}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  className="p-[var(--space-lg)] text-center text-[var(--text-sm)]"
                  style={{ backgroundColor: 'var(--color-paper)', color: 'var(--color-muted)' }}
                >
                  No memes saved here yet. Open any card and choose Save.
                </div>
              )}

              <div className="flex items-center justify-between text-[var(--text-sm)]" style={{ color: 'var(--color-muted)' }}>
                <Link href={`/profile/${col.ownerHandle}`} className="hover:text-[var(--color-ink)]">
                  [{col.ownerHandle}]
                </Link>
                <div className="flex items-center gap-[14px]">
                  <span className="num">{items.length} saved</span>
                  <button
                    type="button"
                    onClick={() => deleteCollection(col.id)}
                    aria-label={`Delete collection ${col.name}`}
                    className="inline-flex items-center gap-[4px] border-0 bg-transparent p-0 cursor-pointer text-[var(--text-xs)]"
                    style={{ color: 'var(--color-error)' }}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
