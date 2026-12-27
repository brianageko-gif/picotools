'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PDFDocument } from 'pdf-lib';

let pdfjsPromise = null;

async function getPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('PDF processing is only available in the browser.');
  }
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist/webpack.mjs').then((mod) => {
      const pdfjs = mod?.default || mod;
      if (pdfjs?.GlobalWorkerOptions) {
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      }
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function sanitizeOutputName(raw, fallback = 'reordered-pdf') {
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

async function renderThumbnailsFromBuffer(buffer) {
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: buffer.slice(0) });
  try {
    const doc = await loadingTask.promise;
    const total = doc.numPages;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Could not initialize 2D canvas context.');

    const thumbs = [];
    for (let pageNum = 1; pageNum <= total; pageNum += 1) {
      const page = await doc.getPage(pageNum);
      const baseVp = page.getViewport({ scale: 1 });
      const scale = Math.min(0.45, 220 / Math.max(1, baseVp.width));
      const viewport = page.getViewport({ scale });

      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      thumbs.push({
        originalIndex: pageNum - 1,
        originalPage: pageNum,
        thumbUrl: dataUrl,
      });
      page.cleanup?.();
    }

    canvas.width = 0;
    canvas.height = 0;
    return thumbs;
  } finally {
    await loadingTask?.destroy?.().catch(() => {});
  }
}

export default function ReorderPdfPages() {
  const fileInputRef = useRef(null);
  const activeUrlRef = useRef(null);

  const [fileInfo, setFileInfo] = useState(null);
  const [pageOrder, setPageOrder] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isReordering, setIsReordering] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [outputName, setOutputName] = useState('reordered-pdf');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const revokeResultUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeResultUrl();
    };
  }, [revokeResultUrl]);

  const handleSelectFile = useCallback(
    async (file) => {
      if (!file) return;
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        setError('Please select a valid PDF file (.pdf).');
        return;
      }

      setError('');
      revokeResultUrl();
      setResult(null);
      setPageOrder([]);
      setIsInspecting(true);

      try {
        const buffer = await file.arrayBuffer();
        const thumbs = await renderThumbnailsFromBuffer(buffer);
        if (thumbs.length < 2) {
          setError('This PDF only has 1 page. Select a PDF with 2 or more pages to reorder.');
          setFileInfo(null);
          return;
        }
        const base = sanitizeOutputName(file.name, 'document').replace(/\.pdf$/i, '');
        setFileInfo({
          name: file.name,
          size: file.size,
          pageCount: thumbs.length,
          buffer,
        });
        setPageOrder(thumbs);
        setOutputName(`${base}-reordered`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect this PDF.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeResultUrl]
  );

  const movePage = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= pageOrder.length) return;
    revokeResultUrl();
    setResult(null);
    setPageOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const reverseOrder = () => {
    revokeResultUrl();
    setResult(null);
    setPageOrder((prev) => [...prev].reverse());
  };

  const resetOrder = () => {
    revokeResultUrl();
    setResult(null);
    setPageOrder((prev) => [...prev].sort((a, b) => a.originalIndex - b.originalIndex));
  };

  const handleSaveReordered = async () => {
    if (!fileInfo?.buffer || !pageOrder.length) {
      setError('Select a multi-page PDF file first.');
      return;
    }

    setError('');
    setIsReordering(true);
    revokeResultUrl();
    setResult(null);

    try {
      const srcDoc = await PDFDocument.load(fileInfo.buffer.slice(0), {
        ignoreEncryption: true,
      });
      const outDoc = await PDFDocument.create();
      const indices = pageOrder.map((p) => p.originalIndex);
      const copied = await outDoc.copyPages(srcDoc, indices);
      for (const page of copied) {
        outDoc.addPage(page);
      }

      const bytes = await outDoc.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const dataUrl = `data:application/pdf;base64,${uint8ToBase64(bytes)}`;
      activeUrlRef.current = url;

      setResult({
        url,
        dataUrl,
        filename: sanitizeOutputName(outputName),
        size: blob.size,
        pageCount: outDoc.getPageCount(),
      });
    } catch (err) {
      setError(err?.message || 'Failed to reorder PDF pages.');
    } finally {
      setIsReordering(false);
    }
  };

  const hasChangedOrder = pageOrder.some((item, idx) => item.originalIndex !== idx);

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
          {fileInfo && (
            <button
              type="button"
              onClick={() => {
                revokeResultUrl();
                setResult(null);
                setFileInfo(null);
                setPageOrder([]);
                setError('');
              }}
              className="text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              Choose another PDF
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
            const dropped = e.dataTransfer?.files?.[0];
            if (dropped) handleSelectFile(dropped);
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
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              if (picked) handleSelectFile(picked);
              e.target.value = '';
            }}
          />
          <div className="mx-auto mb-2 inline-flex rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold tracking-wide text-white">
            REORDER PAGES
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Rendering page thumbnails...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a multi-page PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Rearrange pages with thumbnail previews and save a new PDF locally.
          </p>
        </div>

        {pageOrder.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Page Sequence ({pageOrder.length} pages){hasChangedOrder ? ' · Modified' : ''}
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={isReordering}
                  onClick={reverseOrder}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  Reverse Order
                </button>
                <button
                  type="button"
                  disabled={isReordering || !hasChangedOrder}
                  onClick={resetOrder}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  Reset Original
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {pageOrder.map((page, idx) => (
                <div
                  key={`${page.originalIndex}-${idx}`}
                  className="rounded-lg border border-slate-200 bg-slate-50/50 p-2.5 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="rounded bg-blue-600 px-1.5 py-0.5 font-bold text-white">
                        #{idx + 1}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Orig p.{page.originalPage}
                      </span>
                    </div>
                    <div className="aspect-[3/4] w-full overflow-hidden rounded border border-slate-200 bg-white">
                      <img
                        src={page.thumbUrl}
                        alt={`Original page ${page.originalPage}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 pt-1">
                    <button
                      type="button"
                      disabled={idx === 0 || isReordering}
                      onClick={() => movePage(idx, -1)}
                      className="flex-1 rounded border border-slate-300 bg-white py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      &larr; Earlier
                    </button>
                    <button
                      type="button"
                      disabled={idx === pageOrder.length - 1 || isReordering}
                      onClick={() => movePage(idx, 1)}
                      className="flex-1 rounded border border-slate-300 bg-white py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Later &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
              <label className="block text-xs font-medium text-slate-700">
                Output filename
                <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                  <input
                    type="text"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    className="w-44 bg-transparent text-slate-900 focus:outline-none"
                    placeholder="reordered-pdf"
                  />
                  <span className="text-slate-400">.pdf</span>
                </div>
              </label>

              <button
                type="button"
                disabled={isReordering || isInspecting}
                onClick={handleSaveReordered}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isReordering && <Spinner className="h-4 w-4 text-white" />}
                {isReordering ? 'Saving PDF...' : 'Save Reordered PDF'}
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
                  Saved reordered PDF ({result.pageCount} pages)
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
                  {isDownloading ? 'Downloading...' : 'Download Reordered PDF'}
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
        <h2 className="text-base font-semibold">Reorder PDF Pages Notes & Edge Cases</h2>
        <p>Rearrange multi-chapter decks, proposals, or scanned packets before sharing.</p>
        <p className="text-slate-600">Caveat: Document outline bookmarks and internal named destinations can shift if sections move across chapters.</p>
        <div className="space-y-2 pt-1">
          <p><strong>Will reordering affect page dimensions?</strong> No, MediaBox and CropBox sizes remain unchanged per page.</p>
          <p><strong>Should I verify links after moving pages?</strong> Yes, spot-check internal cross-references on rearranged sections.</p>
        </div>
      </section>
    </div>
  );
}
