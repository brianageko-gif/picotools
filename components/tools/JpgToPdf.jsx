'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PDFDocument } from 'pdf-lib';

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function sanitizeOutputName(raw, fallback = 'images-to-pdf') {
  const cleaned = (raw || fallback)
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${cleaned || fallback}.pdf`;
}

function uint8ToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

// Points (1 inch = 72 pt)
const PAGE_SIZES = {
  fit: { label: 'Fit to Image', width: null, height: null },
  a4: { label: 'A4', width: 595.28, height: 841.89 },
  letter: { label: 'Letter', width: 612, height: 792 },
};

async function readImageMeta(file) {
  const buffer = await file.arrayBuffer();
  const mime = (file.type || '').toLowerCase();
  const isJpg = mime === 'image/jpeg' || mime === 'image/jpg' || /\.(jpe?g)$/i.test(file.name);
  const isPng = mime === 'image/png' || /\.png$/i.test(file.name);

  if (!isJpg && !isPng) {
    throw new Error(`Unsupported format for "${file.name}". Use JPG or PNG images.`);
  }

  const blob = new Blob([buffer], { type: isPng ? 'image/png' : 'image/jpeg' });
  const previewUrl = URL.createObjectURL(blob);

  const dims = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => reject(new Error(`Could not read image dimensions for "${file.name}".`));
    img.src = previewUrl;
  });

  return {
    name: file.name,
    size: file.size,
    kind: isPng ? 'png' : 'jpg',
    width: dims.width,
    height: dims.height,
    buffer,
    previewUrl,
  };
}

export default function JpgToPdf() {
  const fileInputRef = useRef(null);
  const itemsRef = useRef([]);
  const activeUrlRef = useRef(null);

  const [items, setItems] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [pageSizeKey, setPageSizeKey] = useState('fit');
  const [marginPt, setMarginPt] = useState(24);
  const [outputName, setOutputName] = useState('converted-images');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const revokeResultUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  const revokeItemPreviews = useCallback((list) => {
    for (const item of list || []) {
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeResultUrl();
      revokeItemPreviews(itemsRef.current);
    };
  }, [revokeResultUrl, revokeItemPreviews]);

  const addFiles = useCallback(
    async (fileList) => {
      const incoming = Array.from(fileList || []).filter(
        (f) =>
          f &&
          (f.type === 'image/jpeg' ||
            f.type === 'image/jpg' ||
            f.type === 'image/png' ||
            /\.(jpe?g|png)$/i.test(f.name))
      );

      if (!incoming.length) {
        setError('Please select JPG or PNG image files.');
        return;
      }

      setError('');
      revokeResultUrl();
      setResult(null);
      setIsInspecting(true);

      try {
        const loaded = await Promise.all(
          incoming.map(async (file, idx) => {
            const meta = await readImageMeta(file);
            return {
              id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
              ...meta,
            };
          })
        );
        setItems((prev) => {
          const next = [...prev, ...loaded];
          itemsRef.current = next;
          return next;
        });
      } catch (err) {
        setError(err?.message || 'Could not read one of the selected images.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeResultUrl]
  );

  const moveItem = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    revokeResultUrl();
    setResult(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      itemsRef.current = copy;
      return copy;
    });
  };

  const removeItem = (id) => {
    revokeResultUrl();
    setResult(null);
    setItems((prev) => {
      const removed = prev.find((i) => i.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      const next = prev.filter((i) => i.id !== id);
      itemsRef.current = next;
      return next;
    });
  };

  const clearAll = () => {
    revokeResultUrl();
    revokeItemPreviews(itemsRef.current);
    itemsRef.current = [];
    setItems([]);
    setResult(null);
    setError('');
  };

  const handleCreatePdf = async () => {
    if (!items.length) {
      setError('Add at least one JPG or PNG image first.');
      return;
    }

    setError('');
    setIsBuilding(true);
    revokeResultUrl();
    setResult(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const preset = PAGE_SIZES[pageSizeKey] || PAGE_SIZES.fit;
      const safeMargin = pageSizeKey === 'fit' ? 0 : Math.max(0, Number(marginPt) || 0);

      for (const item of items) {
        const embedded =
          item.kind === 'png'
            ? await pdfDoc.embedPng(item.buffer.slice(0))
            : await pdfDoc.embedJpg(item.buffer.slice(0));

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSizeKey === 'fit' || !preset.width || !preset.height) {
          const page = pdfDoc.addPage([imgW, imgH]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: imgW,
            height: imgH,
          });
        } else {
          // Match page orientation to image aspect ratio for cleaner fit
          const landscape = imgW > imgH;
          const pageW = landscape ? Math.max(preset.width, preset.height) : Math.min(preset.width, preset.height);
          const pageH = landscape ? Math.min(preset.width, preset.height) : Math.max(preset.width, preset.height);

          const availW = Math.max(36, pageW - safeMargin * 2);
          const availH = Math.max(36, pageH - safeMargin * 2);
          const scale = Math.min(availW / imgW, availH / imgH);

          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;

          const page = pdfDoc.addPage([pageW, pageH]);
          page.drawImage(embedded, {
            x,
            y,
            width: drawW,
            height: drawH,
          });
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const dataUrl = `data:application/pdf;base64,${uint8ToBase64(pdfBytes)}`;
      activeUrlRef.current = url;

      setResult({
        url,
        dataUrl,
        filename: sanitizeOutputName(outputName),
        size: blob.size,
        pageCount: pdfDoc.getPageCount(),
      });
    } catch (err) {
      setError(err?.message || 'Failed to build PDF from images.');
    } finally {
      setIsBuilding(false);
    }
  };

  const totalInputBytes = items.reduce((sum, item) => sum + item.size, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <Link
          href="/"
          className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-700"
        >
          <span>&larr;</span> Back to Store
        </Link>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
          PDF Tools
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            100% Browser-Based &middot; Files Never Leave Your Device
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              Clear all ({items.length})
            </button>
          )}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            addFiles(e.dataTransfer?.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
            isDragging
              ? 'border-blue-500 bg-blue-50/70'
              : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-slate-50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,.jpg,.jpeg,.png"
            multiple
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <div className="mx-auto mb-2 inline-flex rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold tracking-wide text-white">
            JPG &rarr; PDF
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Reading images...'
              : 'Drop JPG or PNG images here, or click to select multiple files'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Arrange pages in order and combine them into a single PDF locally.
          </p>
        </div>

        {items.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                Pages Queue ({items.length} {items.length === 1 ? 'image' : 'images'})
              </span>
              <span>Total input: {formatBytes(totalInputBytes)}</span>
            </div>

            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/40">
              {items.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="h-11 w-11 shrink-0 rounded border border-slate-200 bg-white object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900">
                        <span className="mr-2 inline-block rounded bg-slate-200 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                          {idx + 1}
                        </span>
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.width}&times;{item.height}px &middot; {formatBytes(item.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0 || isBuilding}
                      onClick={() => moveItem(idx, -1)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || isBuilding}
                      onClick={() => moveItem(idx, 1)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      disabled={isBuilding}
                      onClick={() => removeItem(item.id)}
                      className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Page Size</p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(PAGE_SIZES).map(([key, cfg]) => (
                    <button
                      key={key}
                      type="button"
                      disabled={isBuilding}
                      onClick={() => setPageSizeKey(key)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                        pageSizeKey === key
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Page Margin ({pageSizeKey === 'fit' ? '0 pt (Fit)' : `${marginPt} pt`})
                </label>
                <input
                  type="range"
                  min={0}
                  max={72}
                  step={4}
                  disabled={pageSizeKey === 'fit' || isBuilding}
                  value={marginPt}
                  onChange={(e) => setMarginPt(Number(e.target.value))}
                  className="w-full accent-blue-600 disabled:opacity-40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Output Filename
                </label>
                <div className="flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm">
                  <input
                    type="text"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    className="w-full bg-transparent text-slate-900 focus:outline-none"
                    placeholder="converted-images"
                  />
                  <span className="text-slate-400 text-xs">.pdf</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isBuilding || isInspecting}
                onClick={handleCreatePdf}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isBuilding && <Spinner className="h-4 w-4 text-white" />}
                {isBuilding ? 'Building PDF...' : 'Create PDF Now'}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-emerald-950">
                  Created PDF ({result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'})
                </p>
                <p className="text-xs text-emerald-800">
                  Output size: {formatBytes(result.size)} &middot; File: {result.filename}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={result.dataUrl}
                  download={result.filename}
                  onClick={() => {
                    setIsDownloading(true);
                    setTimeout(() => setIsDownloading(false), 600);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  {isDownloading && <Spinner className="h-4 w-4 text-white" />}
                  {isDownloading ? 'Downloading...' : 'Download PDF'}
                </a>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100/60"
                >
                  Open PDF
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">JPG to PDF Notes & Edge Cases</h2>
        <p>Bundle receipts, ID scans, or site photos into one portable submission packet.</p>
        <p className="text-slate-600">Caveat: Mixing portrait and landscape JPEGs without page-fit rules can clip margins or create uneven borders.</p>
        <div className="space-y-2 pt-1">
          <p><strong>How should I prep phone photos first?</strong> Crop excess desk background and check orientation before combining.</p>
          <p><strong>Can I control print sizing?</strong> Match target paper margins so multi-photo handouts print cleanly.</p>
        </div>
      </section>
    </div>
  );
}
