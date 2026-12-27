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

function sanitizeOutputName(raw, fallback = 'cropped-pdf') {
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

async function inspectFirstPage(buffer) {
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: buffer.slice(0) });
  try {
    const doc = await loadingTask.promise;
    const totalPages = doc.numPages;
    const page = await doc.getPage(1);
    const rawVp = page.getViewport({ scale: 1 });
    const scale = Math.min(0.65, 320 / Math.max(1, rawVp.width));
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Could not initialize 2D canvas context.');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport }).promise;

    const previewUrl = canvas.toDataURL('image/jpeg', 0.85);
    canvas.width = 0;
    canvas.height = 0;
    page.cleanup?.();

    return {
      pageCount: totalPages,
      pageWidthPt: rawVp.width,
      pageHeightPt: rawVp.height,
      previewUrl,
    };
  } finally {
    await loadingTask?.destroy?.().catch(() => {});
  }
}

export default function CropPdfMargins() {
  const fileInputRef = useRef(null);
  const activeUrlRef = useRef(null);

  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [topPt, setTopPt] = useState(24);
  const [bottomPt, setBottomPt] = useState(24);
  const [leftPt, setLeftPt] = useState(24);
  const [rightPt, setRightPt] = useState(24);
  const [outputName, setOutputName] = useState('cropped-pdf');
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
      setIsInspecting(true);

      try {
        const buffer = await file.arrayBuffer();
        const meta = await inspectFirstPage(buffer);
        const base = sanitizeOutputName(file.name, 'document').replace(/\.pdf$/i, '');
        setFileInfo({
          name: file.name,
          size: file.size,
          buffer,
          ...meta,
        });
        setOutputName(`${base}-cropped`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect this PDF.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeResultUrl]
  );

  const handleCrop = async () => {
    if (!fileInfo?.buffer) {
      setError('Select a PDF file first.');
      return;
    }

    const t = Math.max(0, Number(topPt) || 0);
    const b = Math.max(0, Number(bottomPt) || 0);
    const l = Math.max(0, Number(leftPt) || 0);
    const r = Math.max(0, Number(rightPt) || 0);

    setError('');
    setIsCropping(true);
    revokeResultUrl();
    setResult(null);

    try {
      const pdfDoc = await PDFDocument.load(fileInfo.buffer.slice(0), {
        ignoreEncryption: true,
      });
      const pages = pdfDoc.getPages();

      for (let idx = 0; idx < pages.length; idx += 1) {
        const page = pages[idx];
        const { x, y, width, height } = page.getMediaBox();
        const nextW = width - l - r;
        const nextH = height - t - b;
        if (nextW < 36 || nextH < 36) {
          throw new Error(
            `Margins are too large for page ${idx + 1}. Keep final width and height at least 36 pt.`
          );
        }
        page.setCropBox(x + l, y + b, nextW, nextH);
      }

      const bytes = await pdfDoc.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const dataUrl = `data:application/pdf;base64,${uint8ToBase64(bytes)}`;
      activeUrlRef.current = url;

      setResult({
        url,
        dataUrl,
        filename: sanitizeOutputName(outputName),
        size: blob.size,
        pageCount: pages.length,
      });
    } catch (err) {
      setError(err?.message || 'Failed to crop PDF margins.');
    } finally {
      setIsCropping(false);
    }
  };

  const baseW = fileInfo?.pageWidthPt || 595;
  const baseH = fileInfo?.pageHeightPt || 842;
  const tVal = Math.max(0, Number(topPt) || 0);
  const bVal = Math.max(0, Number(bottomPt) || 0);
  const lVal = Math.max(0, Number(leftPt) || 0);
  const rVal = Math.max(0, Number(rightPt) || 0);

  const topPct = Math.min(45, (tVal / baseH) * 100);
  const bottomPct = Math.min(45, (bVal / baseH) * 100);
  const leftPct = Math.min(45, (lVal / baseW) * 100);
  const rightPct = Math.min(45, (rVal / baseW) * 100);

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
            CROP MARGINS
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Rendering page preview...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Trim top, bottom, left, and right PDF margins locally in your browser.
          </p>
        </div>

        {fileInfo && (
          <div className="grid gap-5 rounded-xl border border-slate-200 bg-slate-50/50 p-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Top trim (pt)
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={topPt}
                    onChange={(e) => {
                      setTopPt(e.target.value);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Bottom trim (pt)
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={bottomPt}
                    onChange={(e) => {
                      setBottomPt(e.target.value);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Left trim (pt)
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={leftPt}
                    onChange={(e) => {
                      setLeftPt(e.target.value);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Right trim (pt)
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={rightPt}
                    onChange={(e) => {
                      setRightPt(e.target.value);
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <label className="block text-xs font-medium text-slate-700">
                  Output filename
                  <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                    <input
                      type="text"
                      value={outputName}
                      onChange={(e) => setOutputName(e.target.value)}
                      className="w-40 bg-transparent text-slate-900 focus:outline-none"
                      placeholder="cropped-pdf"
                    />
                    <span className="text-slate-400 text-xs">.pdf</span>
                  </div>
                </label>

                <button
                  type="button"
                  disabled={isCropping || isInspecting}
                  onClick={handleCrop}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  {isCropping && <Spinner className="h-4 w-4 text-white" />}
                  {isCropping ? 'Cropping PDF...' : 'Crop Margins Now'}
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-3 flex flex-col items-center justify-center">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Page 1 Crop Frame
              </p>
              <div className="relative inline-block overflow-hidden rounded border border-slate-300 bg-slate-100">
                <img
                  src={fileInfo.previewUrl}
                  alt="Page 1 crop preview"
                  className="block max-h-[220px] w-auto object-contain"
                />
                <div
                  style={{
                    top: `${topPct}%`,
                    bottom: `${bottomPct}%`,
                    left: `${leftPct}%`,
                    right: `${rightPct}%`,
                  }}
                  className="pointer-events-none absolute border-2 border-dashed border-blue-600 bg-blue-500/10"
                />
              </div>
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
                  Cropped {result.pageCount} {result.pageCount === 1 ? 'page' : 'pages'}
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
                  {isDownloading ? 'Downloading...' : 'Download Cropped PDF'}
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
        <h2 className="text-base font-semibold">Crop PDF Margins Notes & Edge Cases</h2>
        <p>Trim scanner borders, header bleed, or wide spreadsheet margins for cleaner reading.</p>
        <p className="text-slate-600">Caveat: Aggressive cropping can clip footnotes or bleed marks if CropBox values exceed content bounds.</p>
        <div className="space-y-2 pt-1">
          <p><strong>Does cropping permanently delete hidden text?</strong> Viewers hide clipped regions, so sanitize confidential PDFs separately.</p>
          <p><strong>Should I test one page first?</strong> Yes, confirm margin offsets on a sample page before batching.</p>
        </div>
      </section>
    </div>
  );
}
