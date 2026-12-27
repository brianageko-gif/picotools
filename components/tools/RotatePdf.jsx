'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PDFDocument, degrees } from 'pdf-lib';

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

function sanitizeOutputName(raw, fallback = 'rotated-pdf') {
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

function parsePageIndices(rangeStr, totalPages) {
  const parts = String(rangeStr || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  if (!parts.length) {
    throw new Error('Enter at least one page number or range (for example: 1, 3-5).');
  }

  const indices = new Set();
  for (const part of parts) {
    const single = part.match(/^(\d+)$/);
    const range = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (single) {
      const pageNum = Number(single[1]);
      if (pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page ${pageNum} is out of range (1–${totalPages}).`);
      }
      indices.add(pageNum - 1);
    } else if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages || start > end) {
        throw new Error(`Invalid range "${part}" for a ${totalPages}-page PDF.`);
      }
      for (let p = start; p <= end; p += 1) {
        indices.add(p - 1);
      }
    } else {
      throw new Error(`Could not understand "${part}". Use numbers or ranges like 1, 3-5.`);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

async function inspectPdf(file) {
  const buffer = await file.arrayBuffer();
  try {
    const pdfjs = await getPdfJs();
    const loadingTask = pdfjs.getDocument({ data: buffer.slice(0) });
    try {
      const doc = await loadingTask.promise;
      return { pageCount: doc.numPages, buffer };
    } finally {
      await loadingTask?.destroy?.().catch(() => {});
    }
  } catch {
    const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    return { pageCount: pdfDoc.getPageCount(), buffer };
  }
}

export default function RotatePdf() {
  const fileInputRef = useRef(null);
  const activeUrlRef = useRef(null);

  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [angle, setAngle] = useState(90); // 90 | 180 | 270
  const [scope, setScope] = useState('all'); // 'all' | 'custom'
  const [pageRange, setPageRange] = useState('1');
  const [outputName, setOutputName] = useState('rotated-pdf');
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
        const { pageCount, buffer } = await inspectPdf(file);
        const base = sanitizeOutputName(file.name, 'document').replace(/\.pdf$/i, '');
        setFileInfo({
          name: file.name,
          size: file.size,
          pageCount,
          buffer,
        });
        setOutputName(`${base}-rotated`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect this PDF.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeResultUrl]
  );

  const handleRotate = async () => {
    if (!fileInfo?.buffer) {
      setError('Select a PDF file first.');
      return;
    }

    setError('');
    setIsRotating(true);
    revokeResultUrl();
    setResult(null);

    try {
      const pdfDoc = await PDFDocument.load(fileInfo.buffer.slice(0), {
        ignoreEncryption: true,
      });
      const pages = pdfDoc.getPages();
      const total = pages.length;

      const targetIndices =
        scope === 'all' ? pages.map((_, idx) => idx) : parsePageIndices(pageRange, total);

      for (const idx of targetIndices) {
        const page = pages[idx];
        const currentAngle = page.getRotation()?.angle || 0;
        const nextAngle = (currentAngle + angle) % 360;
        page.setRotation(degrees(nextAngle));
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
        rotatedCount: targetIndices.length,
        totalPages: total,
        angle,
      });
    } catch (err) {
      setError(err?.message || 'Failed to rotate PDF pages.');
    } finally {
      setIsRotating(false);
    }
  };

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
            ROTATE PDF
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Inspecting PDF pages...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Rotate all pages or specific page ranges by 90°, 180°, or 270° clockwise.
          </p>
        </div>

        {fileInfo && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Rotation Angle (Clockwise)</p>
                <div className="flex flex-wrap gap-2">
                  {[90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      disabled={isRotating}
                      onClick={() => {
                        setAngle(deg);
                        revokeResultUrl();
                        setResult(null);
                      }}
                      className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${
                        angle === deg
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {deg}&deg; CW
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 mb-1.5">Pages to Rotate</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isRotating}
                    onClick={() => {
                      setScope('all');
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      scope === 'all'
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    All Pages ({fileInfo.pageCount})
                  </button>
                  <button
                    type="button"
                    disabled={isRotating}
                    onClick={() => {
                      setScope('custom');
                      revokeResultUrl();
                      setResult(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      scope === 'custom'
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    Specific Pages
                  </button>
                </div>
              </div>
            </div>

            {scope === 'custom' && (
              <label className="block text-xs font-medium text-slate-700">
                Page numbers or ranges (1 to {fileInfo.pageCount})
                <input
                  type="text"
                  value={pageRange}
                  onChange={(e) => {
                    setPageRange(e.target.value);
                    revokeResultUrl();
                    setResult(null);
                  }}
                  placeholder="e.g. 1, 3-4"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </label>
            )}

            <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
              <label className="block text-xs font-medium text-slate-700">
                Output filename
                <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                  <input
                    type="text"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    className="w-44 bg-transparent text-slate-900 focus:outline-none"
                    placeholder="rotated-pdf"
                  />
                  <span className="text-slate-400">.pdf</span>
                </div>
              </label>

              <button
                type="button"
                disabled={isRotating || isInspecting}
                onClick={handleRotate}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isRotating && <Spinner className="h-4 w-4 text-white" />}
                {isRotating ? 'Rotating PDF...' : `Rotate ${angle}° Now`}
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
                  Rotated {result.rotatedCount} of {result.totalPages} pages by {result.angle}&deg; CW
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
                  {isDownloading ? 'Downloading...' : 'Download Rotated PDF'}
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
        <h2 className="text-base font-semibold">Rotate PDF Notes & Edge Cases</h2>
        <p>Fix sideways 90° or upside-down 180° scans from flatbed and sheet-fed feeders.</p>
        <p className="text-slate-600">Caveat: Rotation flags update display orientation; verify printer driver auto-rotate settings on physical output.</p>
        <div className="space-y-2 pt-1">
          <p><strong>Can I rotate only selected pages?</strong> Yes, target specific page numbers instead of rotating the whole file.</p>
          <p><strong>Does rotation reduce scan sharpness?</strong> No, page rotation does not re-encode embedded raster images.</p>
        </div>
      </section>
    </div>
  );
}
