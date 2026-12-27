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

function sanitizeBaseName(raw, fallback = 'split-pdf') {
  const cleaned = (raw || fallback)
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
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

function parsePageRanges(rangeStr, totalPages) {
  const parts = String(rangeStr || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  if (!parts.length) {
    throw new Error('Enter at least one page or range (for example: 1-3, 5).');
  }

  const indices = [];
  const seen = new Set();

  for (const part of parts) {
    const singleMatch = part.match(/^(\d+)$/);
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);

    if (singleMatch) {
      const pageNum = Number(singleMatch[1]);
      if (pageNum < 1 || pageNum > totalPages) {
        throw new Error(`Page ${pageNum} is out of range (1–${totalPages}).`);
      }
      const idx = pageNum - 1;
      if (!seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
    } else if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages || start > end) {
        throw new Error(`Invalid page range "${part}" for a ${totalPages}-page PDF.`);
      }
      for (let p = start; p <= end; p += 1) {
        const idx = p - 1;
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
    } else {
      throw new Error(`Could not understand "${part}". Use numbers or ranges like 1-3, 5.`);
    }
  }

  return indices;
}

async function inspectPdfFile(file) {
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

export default function SplitPdf() {
  const fileInputRef = useRef(null);
  const outputsRef = useRef([]);
  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const [mode, setMode] = useState('range');
  const [rangeInput, setRangeInput] = useState('1');
  const [outputPrefix, setOutputPrefix] = useState('extracted-pages');
  const [outputs, setOutputs] = useState([]);
  const [error, setError] = useState('');

  const clearOutputs = useCallback(() => {
    for (const item of outputsRef.current) {
      if (item?.url) URL.revokeObjectURL(item.url);
    }
    outputsRef.current = [];
    setOutputs([]);
  }, []);

  useEffect(() => {
    return () => {
      for (const item of outputsRef.current) {
        if (item?.url) URL.revokeObjectURL(item.url);
      }
    };
  }, []);

  const handleSelectFile = useCallback(
    async (file) => {
      if (!file) return;
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        setError('Please select a valid PDF file (.pdf).');
        return;
      }

      setError('');
      clearOutputs();
      setIsInspecting(true);

      try {
        const { pageCount, buffer } = await inspectPdfFile(file);
        const base = sanitizeBaseName(file.name, 'document');
        setFileInfo({
          name: file.name,
          size: file.size,
          pageCount,
          buffer,
        });
        setRangeInput(pageCount > 1 ? `1-${Math.min(pageCount, 2)}` : '1');
        setOutputPrefix(`${base}-split`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect this PDF.');
      } finally {
        setIsInspecting(false);
      }
    },
    [clearOutputs]
  );

  const handleSplit = async () => {
    if (!fileInfo?.buffer) {
      setError('Select a PDF file first.');
      return;
    }

    setError('');
    setIsSplitting(true);
    clearOutputs();

    try {
      const srcDoc = await PDFDocument.load(fileInfo.buffer.slice(0), {
        ignoreEncryption: true,
      });
      const totalPages = srcDoc.getPageCount();
      const prefix = sanitizeBaseName(outputPrefix, 'split-pdf');
      const generated = [];

      if (mode === 'range') {
        const selectedIndices = parsePageRanges(rangeInput, totalPages);
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, selectedIndices);
        for (const page of copied) {
          outDoc.addPage(page);
        }
        const bytes = await outDoc.save();
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const dataUrl = `data:application/pdf;base64,${uint8ToBase64(bytes)}`;
        generated.push({
          id: 'range-doc',
          label: `Pages ${selectedIndices.map((i) => i + 1).join(', ')}`,
          filename: `${prefix}.pdf`,
          pageCount: selectedIndices.length,
          size: blob.size,
          url,
          dataUrl,
        });
      } else {
        const padWidth = String(totalPages).length;
        for (let idx = 0; idx < totalPages; idx += 1) {
          const pageDoc = await PDFDocument.create();
          const [copied] = await pageDoc.copyPages(srcDoc, [idx]);
          pageDoc.addPage(copied);
          const bytes = await pageDoc.save();
          const blob = new Blob([bytes], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          const dataUrl = `data:application/pdf;base64,${uint8ToBase64(bytes)}`;
          const pageNumberStr = String(idx + 1).padStart(padWidth, '0');
          generated.push({
            id: `page-${idx + 1}`,
            label: `Page ${idx + 1} of ${totalPages}`,
            filename: `${prefix}-page-${pageNumberStr}.pdf`,
            pageCount: 1,
            size: blob.size,
            url,
            dataUrl,
          });
        }
      }

      outputsRef.current = generated;
      setOutputs(generated);
    } catch (err) {
      setError(err?.message || 'Failed to split PDF.');
    } finally {
      setIsSplitting(false);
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
                clearOutputs();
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
            PDF
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Inspecting PDF pages...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Extract specific pages/ranges into a single PDF or split every page into separate PDFs.
          </p>
        </div>

        {fileInfo && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Split Mode ({fileInfo.pageCount} pages available)
              </span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMode('range');
                    clearOutputs();
                    setError('');
                  }}
                  className={`rounded-md px-3 py-1.5 font-medium transition ${
                    mode === 'range'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Extract Pages / Range
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('each');
                    clearOutputs();
                    setError('');
                  }}
                  className={`rounded-md px-3 py-1.5 font-medium transition ${
                    mode === 'each'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Every Page Separate
                </button>
              </div>
            </div>

            {mode === 'range' ? (
              <div className="space-y-2">
                <label className="block text-xs font-medium text-slate-700">
                  Pages or ranges (1 to {fileInfo.pageCount})
                  <input
                    type="text"
                    value={rangeInput}
                    onChange={(e) => {
                      setRangeInput(e.target.value);
                      clearOutputs();
                    }}
                    placeholder="e.g. 1-3, 5"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRangeInput('1');
                      clearOutputs();
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    Page 1 only
                  </button>
                  {fileInfo.pageCount > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRangeInput(`1-${fileInfo.pageCount}`);
                        clearOutputs();
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      All pages (1–{fileInfo.pageCount})
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-600">
                Creates {fileInfo.pageCount} separate single-page PDF files you can download individually.
              </p>
            )}

            <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
              <label className="block text-xs font-medium text-slate-700">
                Output file name / prefix
                <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                  <input
                    type="text"
                    value={outputPrefix}
                    onChange={(e) => setOutputPrefix(e.target.value)}
                    className="w-48 bg-transparent text-slate-900 focus:outline-none"
                    placeholder="extracted-pages"
                  />
                  <span className="text-slate-400">.pdf</span>
                </div>
              </label>

              <button
                type="button"
                disabled={isSplitting || isInspecting}
                onClick={handleSplit}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isSplitting && <Spinner className="h-4 w-4 text-white" />}
                {isSplitting
                  ? 'Splitting PDF...'
                  : mode === 'range'
                  ? 'Extract Pages Now'
                  : `Split Into ${fileInfo.pageCount} PDFs`}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {outputs.length > 0 && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
            <p className="text-sm font-semibold text-emerald-950">
              Ready to download ({outputs.length} {outputs.length === 1 ? 'file' : 'files'})
            </p>
            <ul className="divide-y divide-emerald-200/80 rounded-lg border border-emerald-200 bg-white">
              {outputs.map((item) => {
                const isItemDownloading = downloadingId === item.id;
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{item.filename}</p>
                      <p className="text-xs text-slate-500">
                        {item.label} &middot; {formatBytes(item.size)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={item.dataUrl || item.url}
                        download={item.filename}
                        onClick={() => {
                          setDownloadingId(item.id);
                          setTimeout(() => {
                            setDownloadingId((prev) => (prev === item.id ? null : prev));
                          }, 600);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                      >
                        {isItemDownloading && <Spinner className="h-3.5 w-3.5 text-white" />}
                        {isItemDownloading ? 'Downloading...' : 'Download'}
                      </a>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100/60"
                      >
                        Preview
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">Split PDF Notes & Edge Cases</h2>
        <p>Extract exact page ranges or single-page slices without altering original vector coordinates.</p>
        <p className="text-slate-600">Caveat: Encrypted owner-locked files or linearized PDFs with cross-reference streams may require unlocking first.</p>
        <div className="space-y-2 pt-1">
          <p><strong>Can I split odd and even pages separately?</strong> Run two passes using explicit range lists so duplex scan batches stay paired.</p>
          <p><strong>Does splitting keep embedded fonts?</strong> Yes, font subsets stay intact inside each generated output file.</p>
        </div>
      </section>
    </div>
  );
}
