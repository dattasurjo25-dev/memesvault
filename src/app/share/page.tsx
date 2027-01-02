'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Upload, Check, RotateCcw } from 'lucide-react';
import { useVault } from '@/context/VaultContext';
import { ProgressButton } from '@/components/ProgressButton';
import { UploadVaultAnimation } from '@/components/UploadVaultAnimation';
import {
  processMemeImage,
  validateMemeFile,
  verifyImageMagicBytes,
  type ProcessedUpload,
} from '@/lib/image-utils';

const SHARE_TAGS = ['Wholesome', 'Dev humor', 'Classic', 'Relatable'] as const;

export default function SharePage() {
  const { addMeme, openLightbox } = useVault();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState<ProcessedUpload | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>(['Dev humor']);
  const [formError, setFormError] = useState<string | null>(null);
  const [postedMemeId, setPostedMemeId] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    setFileError(null);
    setFormError(null);
    setPostedMemeId(null);

    const err = validateMemeFile(file);
    if (err) {
      setFileError(err);
      return;
    }

    const validSignature = await verifyImageMagicBytes(file);
    if (!validSignature) {
      setFileError('This file does not look like a real PNG, JPEG, WebP, or GIF image.');
      return;
    }

    setProcessing(true);
    setFileName(file.name);
    try {
      const result = await processMemeImage(file);
      setProcessed(result);
    } catch (e) {
      setFileError(e instanceof Error ? e.message : 'Unable to process image.');
    } finally {
      setProcessing(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!processed) {
      setFormError('Drop or browse an image first.');
      return;
    }
    if (!title.trim()) {
      setFormError('Give it a name.');
      return;
    }

    setSubmitting(true);
    try {
      const minBeat = new Promise((r) => window.setTimeout(r, 950));
      const [res] = await Promise.all([
        addMeme({
          title: title.trim(),
          altText: title.trim(),
          imageUrl: processed.dataUrl,
          width: processed.width,
          height: processed.height,
          tags: selectedTags.length ? selectedTags : ['Relatable'],
          isNsfw: false,
        }),
        minBeat,
      ]);

      if (!res.ok || !res.meme) {
        setFormError(res.error || 'Could not post to the vault.');
        return;
      }
      setPostedMemeId(res.meme.id);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    setProcessed(null);
    setFileName('');
    setTitle('');
    setSelectedTags(['Dev humor']);
    setFileError(null);
    setFormError(null);
    setPostedMemeId(null);
  };

  return (
    <div className="container pt-[56px] pb-[96px]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-[48px] items-start">
        {/* Left column matching reference image 3 */}
        <div className="lg:col-span-6 flex flex-col">
          <h1 className="headline-display" style={{ fontSize: 'var(--text-display-s)' }}>
            Add to the <span className="headline-italic-accent">vault.</span>
          </h1>
          <p
            className="mt-[14px] text-[var(--text-lead)]"
            style={{ color: 'var(--color-muted)', maxWidth: '36ch', lineHeight: 1.5 }}
          >
            Drop in a meme, give it a title and a few tags so people can find it.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
            className="mt-[32px] rounded-[var(--radius-dropzone)] p-[40px] min-h-[290px] flex flex-col items-center justify-center text-center"
            style={{
              backgroundColor: 'var(--color-surface)',
              border: `1px solid ${dragging ? 'var(--color-accent)' : 'var(--color-rule)'}`,
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="visually-hidden"
              aria-label="Choose a meme image or GIF"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />

            {submitting && processed ? (
              <UploadVaultAnimation
                imageUrl={processed.dataUrl}
                title={title}
                phase="uploading"
              />
            ) : postedMemeId && processed ? (
              <div className="flex flex-col items-center gap-[12px] w-full">
                <UploadVaultAnimation
                  imageUrl={processed.dataUrl}
                  title={title}
                  phase="done"
                />
                <div className="flex flex-wrap items-center justify-center gap-[10px]">
                  <button type="button" onClick={() => openLightbox(postedMemeId)} className="btn-primary">
                    View meme
                  </button>
                  <Link href="/" className="btn-secondary">
                    Open gallery
                  </Link>
                  <button type="button" onClick={resetAll} className="btn-secondary">
                    Share another
                  </button>
                </div>
              </div>
            ) : processed ? (
              <div className="flex flex-col items-center gap-[12px]">
                <img
                  src={processed.dataUrl}
                  alt={title || 'Preview'}
                  width={processed.width}
                  height={processed.height}
                  className="max-h-[210px] w-auto object-contain rounded-[14px]"
                />
                <div className="flex items-center gap-[12px] text-[0.8125rem]" style={{ color: 'var(--color-muted)' }}>
                  <span>{fileName}</span>
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex items-center gap-[4px] underline border-0 bg-transparent p-0 cursor-pointer"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    Replace
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-[16px]">
                <Upload size={22} strokeWidth={1.6} style={{ color: 'var(--color-muted)' }} aria-hidden="true" />
                <p className="text-[0.9375rem]" style={{ color: 'var(--color-muted)' }}>
                  {processing ? 'Preparing preview…' : 'Drop your meme here'}
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary min-h-[40px]"
                  disabled={processing}
                >
                  Browse files
                </button>
              </div>
            )}
          </div>

          {fileError && (
            <p role="alert" className="mt-[10px] text-[0.875rem]" style={{ color: 'var(--color-error)' }}>
              {fileError}
            </p>
          )}
        </div>

        {/* Right column matching reference image 3 */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 lg:pt-[8px] flex flex-col gap-[24px]" noValidate>
          <div className="flex flex-col gap-[10px]">
            <label htmlFor="meme-title" className="field-label">
              Title
            </label>
            <input
              id="meme-title"
              name="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Give it a name"
              maxLength={120}
              required
              className="vault-input"
            />
          </div>

          <fieldset className="flex flex-col gap-[10px] border-0 p-0 m-0">
            <legend className="field-label mb-[8px]">Tags</legend>
            <div className="flex flex-wrap gap-[10px]">
              {SHARE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className="filter-chip"
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {formError && (
            <p role="alert" className="text-[0.875rem]" style={{ color: 'var(--color-error)' }}>
              {formError}
            </p>
          )}

          <ProgressButton
            type="submit"
            busy={submitting}
            done={Boolean(postedMemeId)}
            disabled={processing}
            idleLabel="Post to the vault"
            busyLabel="Posting to vault…"
            doneLabel="Posted to vault!"
            className="w-full min-h-[48px] mt-[4px]"
          />
        </form>
      </div>
    </div>
  );
}
