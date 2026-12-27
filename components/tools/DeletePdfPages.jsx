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

function sanitizeOutputName(raw, fallback = 'trimmed-pdf') {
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

function parseDeleteIndices(rangeStr, totalPages) {
  const parts = String(rangeStr || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  if (!parts.length) {
    throw new Error('Enter at least one page number or range to delete (for example: 2, 4-5).');
  }

  const deletedSet = new Set();
  for (const part of parts) {
    const single = part.match(/^(\d+)$/);
    const range = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (single) {
      const pageNum = Number(single[1]);
      if (pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page ${pageNum} is out of range (1–${totalPages}).`);
      }
      deletedSet.add(pageNum - 1);
    } else if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages || start > end) {
        throw new Error(`Invalid range "${part}" for a ${totalPages}-page PDF.`);
      }
      for (let p = start; p <= end; p += 1) {
        deletedSet.add(p - 1);
      }
    } else {
      throw new Error(`Could not understand "${part}". Use numbers or ranges like 2, 4-5.`);
    }
  }

  if (deletedSet.size >= totalPages) {
    throw new Error('Cannot delete every page in the PDF. At least 1 page must remain.');
  }

  return deletedSet;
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

export default function DeletePdfPages() {
  const fileInputRef = useRef(null);
  const activeUrlRef = useRef(null);

  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [deleteInput, setDeleteInput] = useState('1');
  const [outputName, setOutputName] = useState('pages-removed');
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
        if (pageCount < 2) {
          setError('This PDF only has 1 page. Select a PDF with 2 or more pages to remove pages.');
          setFileInfo(null);
          return;
        }
        const base = sanitizeOutputName(file.name, 'document').replace(/\.pdf$/i, '');
        setFileInfo({
          name: file.name,
          size: file.size,
          pageCount,
          buffer,
        });
        setDeleteInput(pageCount >= 2 ? '2' : '1');
        setOutputName(`${base}-trimmed`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect this PDF.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeResultUrl]
  );

  const handleDeletePages = async () => {
    if (!fileInfo?.buffer) {
      setError('Select a multi-page PDF file first.');
      return;
    }

    setError('');
    setIsProcessing(true);
    revokeResultUrl();
    setResult(null);

    try {
      const deletedSet = parseDeleteIndices(deleteInput, fileInfo.pageCount);
      const keepIndices = [];
      for (let i = 0; i < fileInfo.pageCount; i += 1) {
        if (!deletedSet.has(i)) keepIndices.push(i);
      }

      const srcDoc = await PDFDocument.load(fileInfo.buffer.slice(0), {
        ignoreEncryption: true,
      });
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(srcDoc, keepIndices);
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
        deletedCount: deletedSet.size,
        keptCount: keepIndices.length,
        totalPages: fileInfo.pageCount,
      });
    } catch (err) {
      setError(err?.message || 'Failed to remove pages from PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  let liveKeepCount = null;
  let liveDeleteCount = null;
  if (fileInfo?.pageCount) {
    try {
      const delSet = parseDeleteIndices(deleteInput, fileInfo.pageCount);
      liveDeleteCount = delSet.size;
      liveKeepCount = fileInfo.pageCount - delSet.size;
    } catch {
      liveDeleteCount = null;
      liveKeepCount = null;
    }
  }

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
            DELETE PAGES
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Inspecting PDF pages...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a multi-page PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Remove unwanted pages or ranges and save a clean PDF locally in your browser.
          </p>
        </div>

        {fileInfo && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <label className="block text-xs font-medium text-slate-700">
              Pages or ranges to delete (1 to {fileInfo.pageCount})
              <input
                type="text"
                value={deleteInput}
                onChange={(e) => {
                  setDeleteInput(e.target.value);
                  revokeResultUrl();
                  setResult(null);
                }}
                placeholder="e.g. 2, 4-5"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
              />
            </label>

            {liveKeepCount !== null && liveDeleteCount !== null && (
              <p className="text-xs text-slate-600">
                Will remove <strong className="text-rose-700">{liveDeleteCount}</strong>{' '}
                {liveDeleteCount === 1 ? 'page' : 'pages'} and keep{' '}
                <strong className="text-emerald-700">{liveKeepCount}</strong>{' '}
                {liveKeepCount === 1 ? 'page' : 'pages'}.
              </p>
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
                    placeholder="pages-removed"
                  />
                  <span className="text-slate-400">.pdf</span>
                </div>
              </label>

              <button
                type="button"
                disabled={isProcessing || isInspecting}
                onClick={handleDeletePages}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isProcessing && <Spinner className="h-4 w-4 text-white" />}
                {isProcessing ? 'Removing Pages...' : 'Remove Selected Pages'}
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
                  Removed {result.deletedCount} {result.deletedCount === 1 ? 'page' : 'pages'} ({result.keptCount} of {result.totalPages} pages kept)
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
                  {isDownloading ? 'Downloading...' : 'Download Updated PDF'}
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
        <h2 className="text-base font-semibold">Delete PDF Pages Notes & Edge Cases</h2>
        <p>Strip blank dividers, cover sheets, or superseded annexes before distribution.</p>
        <p className="text-slate-600">Caveat: Deleting a page does not automatically redact sensitive text left on adjacent pages.</p>
        <div className="space-y-2 pt-1">
          <p><strong>Is removing a page reversible after export?</strong> Keep your original source file until you confirm the trimmed copy.</p>
          <p><strong>What happens to form fields on kept pages?</strong> Remaining pages keep their layout; re-verify interactive fields if present.</p>
        </div>
      </section>
    </div>
  );
}
