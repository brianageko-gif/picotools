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

function sanitizeOutputName(raw) {
  const base = (raw || 'merged-document')
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base || 'merged-document'}.pdf`;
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

async function inspectPdfPages(file) {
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

export default function MergePdf() {
  const fileInputRef = useRef(null);
  const activeUrlRef = useRef(null);
  const [items, setItems] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [outputName, setOutputName] = useState('merged-pdfs');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [downloadNote, setDownloadNote] = useState('');

  const revokeActiveUrl = useCallback(() => {
    if (activeUrlRef.current) {
      URL.revokeObjectURL(activeUrlRef.current);
      activeUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      revokeActiveUrl();
    };
  }, [revokeActiveUrl]);

  const addFiles = useCallback(
    async (fileList) => {
      const incoming = Array.from(fileList || []).filter(
        (f) => f && (f.type === 'application/pdf' || /\.pdf$/i.test(f.name))
      );
      if (!incoming.length) {
        setError('Please select valid PDF files (.pdf).');
        return;
      }

      setError('');
      setDownloadNote('');
      revokeActiveUrl();
      setResult(null);
      setIsInspecting(true);

      try {
        const inspected = await Promise.all(
          incoming.map(async (file, idx) => {
            const { pageCount, buffer } = await inspectPdfPages(file);
            return {
              id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
              name: file.name,
              size: file.size,
              pageCount,
              buffer,
            };
          })
        );
        setItems((prev) => [...prev, ...inspected]);
      } catch (err) {
        setError(err?.message || 'Could not read one of the selected PDF files.');
      } finally {
        setIsInspecting(false);
      }
    },
    [revokeActiveUrl]
  );

  const moveItem = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    setDownloadNote('');
    revokeActiveUrl();
    setResult(null);
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id) => {
    setDownloadNote('');
    revokeActiveUrl();
    setResult(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setDownloadNote('');
    revokeActiveUrl();
    setItems([]);
    setResult(null);
    setError('');
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('Add at least two PDF files to merge.');
      return;
    }

    setError('');
    setDownloadNote('');
    setIsMerging(true);
    revokeActiveUrl();
    setResult(null);

    try {
      const mergedPdf = await PDFDocument.create();
      for (const item of items) {
        const srcDoc = await PDFDocument.load(item.buffer.slice(0), {
          ignoreEncryption: true,
        });
        const pageIndices = srcDoc.getPageIndices();
        const copiedPages = await mergedPdf.copyPages(srcDoc, pageIndices);
        for (const page of copiedPages) {
          mergedPdf.addPage(page);
        }
      }

      const mergedBytes = await mergedPdf.save();
      const blob = new Blob([mergedBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const dataUrl = `data:application/pdf;base64,${uint8ToBase64(mergedBytes)}`;
      activeUrlRef.current = url;
      const totalPages = mergedPdf.getPageCount();
      const filename = sanitizeOutputName(outputName);

      setResult({
        url,
        dataUrl,
        blob,
        filename,
        size: blob.size,
        totalPages,
        fileCount: items.length,
      });
    } catch (err) {
      setError(
        err?.message ||
          'Failed to merge PDFs. Password-protected or damaged files may block merging.'
      );
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownloadClick = () => {
    if (!result) return;
    setIsDownloading(true);
    setDownloadNote('');
    setTimeout(() => {
      setIsDownloading(false);
    }, 600);
  };

  const handleSavePicker = async () => {
    if (!result?.blob) return;
    setDownloadNote('');
    setIsDownloading(true);
    try {
      if (typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
        const handle = await window.showSaveFilePicker({
          suggestedName: result.filename,
          types: [
            {
              description: 'PDF Document',
              accept: { 'application/pdf': ['.pdf'] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(result.blob);
        await writable.close();
        setDownloadNote(`Saved ${result.filename} directly to your chosen folder.`);
      } else {
        setDownloadNote(
          'Use "Download Merged PDF" or right-click it and choose "Save link as...".'
        );
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setDownloadNote(
          'Save dialog was blocked or unavailable. Use "Download Merged PDF" instead.'
        );
      }
    } finally {
      setIsDownloading(false);
    }
  };

  const totalInputBytes = items.reduce((sum, item) => sum + item.size, 0);
  const totalInputPages = items.reduce((sum, item) => sum + item.pageCount, 0);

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
            accept="application/pdf,.pdf"
            multiple
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <div className="mx-auto mb-2 inline-flex rounded-lg bg-blue-600 px-3 py-1 text-xs font-bold tracking-wide text-white">
            PDF
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Reading PDF page counts...'
              : 'Drop PDFs here, or click to add multiple files'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Select two or more PDF files and arrange them in the order you want them combined.
          </p>
        </div>

        {items.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">
                Merge Queue ({items.length} {items.length === 1 ? 'file' : 'files'} &middot;{' '}
                {totalInputPages} {totalInputPages === 1 ? 'page' : 'pages'})
              </span>
              <span>Total input: {formatBytes(totalInputBytes)}</span>
            </div>

            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/40">
              {items.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">
                      <span className="mr-2 inline-block rounded bg-slate-200 px-1.5 py-0.5 text-xs font-semibold text-slate-700">
                        {idx + 1}
                      </span>
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} &middot;{' '}
                      {formatBytes(item.size)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0 || isMerging}
                      onClick={() => moveItem(idx, -1)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Move ${item.name} up`}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || isMerging}
                      onClick={() => moveItem(idx, 1)}
                      className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Move ${item.name} down`}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      disabled={isMerging}
                      onClick={() => removeItem(item.id)}
                      className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
              <label className="block text-xs font-medium text-slate-700">
                Output filename
                <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                  <input
                    type="text"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    className="w-44 bg-transparent text-slate-900 focus:outline-none"
                    placeholder="merged-pdfs"
                  />
                  <span className="text-slate-400">.pdf</span>
                </div>
              </label>

              <button
                type="button"
                disabled={items.length < 2 || isMerging || isInspecting}
                onClick={handleMerge}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isMerging && <Spinner className="h-4 w-4 text-white" />}
                {isMerging ? 'Merging PDFs...' : 'Merge PDFs Now'}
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
                  Merged {result.fileCount} PDFs ({result.totalPages} total pages)
                </p>
                <p className="text-xs text-emerald-800">
                  Output size: {formatBytes(result.size)} &middot; File: {result.filename}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={result.dataUrl}
                  download={result.filename}
                  onClick={handleDownloadClick}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                >
                  {isDownloading && <Spinner className="h-4 w-4 text-white" />}
                  {isDownloading ? 'Downloading...' : 'Download Merged PDF'}
                </a>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100/60"
                >
                  Open PDF
                </a>
                <button
                  type="button"
                  disabled={isDownloading}
                  onClick={handleSavePicker}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  {isDownloading && <Spinner className="h-3.5 w-3.5 text-slate-700" />}
                  Save As...
                </button>
              </div>
            </div>
            {downloadNote && (
              <p className="text-xs text-emerald-900">{downloadNote}</p>
            )}
          </div>
        )}
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">Merge PDF Notes & Edge Cases</h2>
        <p>Combine invoices, schedules, and attachments into a single reviewable PDF.</p>
        <p className="text-slate-600">Caveat: Merging files with conflicting page sizes or embedded forms can produce inconsistent zoom behavior.</p>
        <div className="space-y-2 pt-1">
          <p><strong>How do I avoid duplicate title pages?</strong> Remove extra cover sheets from source files before merging.</p>
          <p><strong>Does merging flatten annotations?</strong> Check the merged output if source files contain comments or stamps.</p>
        </div>
      </section>
    </div>
  );
}
