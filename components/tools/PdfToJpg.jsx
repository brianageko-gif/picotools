'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

let pdfjsPromise = null;

async function getPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('PDF rendering is only available in the browser.');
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

function sanitizeBaseName(raw, fallback = 'pdf-page') {
  const cleaned = (raw || fallback)
    .trim()
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || fallback;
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

const QUALITY_MODES = {
  sharp: { label: 'High Clarity', scale: 2.0, jpegQuality: 0.9 },
  balanced: { label: 'Balanced', scale: 1.5, jpegQuality: 0.82 },
  compact: { label: 'Smaller JPG', scale: 1.15, jpegQuality: 0.72 },
};

export default function PdfToJpg() {
  const fileInputRef = useRef(null);
  const pagesRef = useRef([]);

  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [qualityKey, setQualityKey] = useState('sharp');
  const [prefix, setPrefix] = useState('pdf-page');
  const [progress, setProgress] = useState(null);
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');

  const clearImages = useCallback(() => {
    for (const item of pagesRef.current) {
      if (item?.url) URL.revokeObjectURL(item.url);
    }
    pagesRef.current = [];
    setImages([]);
  }, []);

  useEffect(() => {
    return () => {
      for (const item of pagesRef.current) {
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
      setProgress(null);
      clearImages();
      setIsInspecting(true);

      let loadingTask = null;
      try {
        const buffer = await file.arrayBuffer();
        const pdfjs = await getPdfJs();
        loadingTask = pdfjs.getDocument({ data: buffer.slice(0) });
        const doc = await loadingTask.promise;
        setFileInfo({
          name: file.name,
          size: file.size,
          pageCount: doc.numPages,
          buffer,
        });
        setPrefix(`${sanitizeBaseName(file.name, 'document')}-page`);
      } catch (err) {
        setError(err?.message || 'Unable to inspect PDF pages.');
      } finally {
        await loadingTask?.destroy?.().catch(() => {});
        setIsInspecting(false);
      }
    },
    [clearImages]
  );

  const handleConvert = async () => {
    if (!fileInfo?.buffer) {
      setError('Select a PDF file first.');
      return;
    }

    setError('');
    setIsConverting(true);
    clearImages();
    setProgress({ current: 0, total: fileInfo.pageCount });

    const { scale, jpegQuality } = QUALITY_MODES[qualityKey] || QUALITY_MODES.sharp;
    const baseName = sanitizeBaseName(prefix, 'pdf-page');

    let loadingTask = null;
    try {
      const pdfjs = await getPdfJs();
      loadingTask = pdfjs.getDocument({ data: fileInfo.buffer.slice(0) });
      const doc = await loadingTask.promise;
      const totalPages = doc.numPages;
      const padWidth = String(totalPages).length;
      const rendered = [];

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) {
        throw new Error('Could not initialize 2D canvas context.');
      }

      for (let pageNum = 1; pageNum <= totalPages; pageNum += 1) {
        setProgress({ current: pageNum, total: totalPages });
        const page = await doc.getPage(pageNum);
        const viewport = page.getViewport({ scale });

        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise;

        const blob = await new Promise((resolve, reject) => {
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error(`Failed to encode page ${pageNum} as JPG.`))),
            'image/jpeg',
            jpegQuality
          );
        });

        const url = URL.createObjectURL(blob);
        const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
        const pageStr = String(pageNum).padStart(padWidth, '0');

        rendered.push({
          id: `jpg-page-${pageNum}`,
          pageNumber: pageNum,
          filename: `${baseName}-${pageStr}.jpg`,
          width: canvas.width,
          height: canvas.height,
          size: blob.size,
          url,
          dataUrl,
        });

        page.cleanup?.();
      }

      canvas.width = 0;
      canvas.height = 0;
      pagesRef.current = rendered;
      setImages(rendered);
    } catch (err) {
      setError(err?.message || 'Failed to convert PDF pages to JPG.');
    } finally {
      await loadingTask?.destroy?.().catch(() => {});
      setIsConverting(false);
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
                clearImages();
                setFileInfo(null);
                setProgress(null);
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
            PDF &rarr; JPG
          </div>
          <p className="text-sm font-semibold text-slate-800">
            {isInspecting
              ? 'Reading PDF page count...'
              : fileInfo
              ? `${fileInfo.name} (${fileInfo.pageCount} pages · ${formatBytes(fileInfo.size)})`
              : 'Drop a PDF here, or click to browse'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Convert every PDF page into crisp JPEG images directly in your browser.
          </p>
        </div>

        {fileInfo && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
            <div className="grid gap-2 sm:grid-cols-3">
              {Object.entries(QUALITY_MODES).map(([key, cfg]) => {
                const active = qualityKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isConverting}
                    onClick={() => setQualityKey(key)}
                    className={`rounded-lg border p-3 text-left transition ${
                      active
                        ? 'border-blue-600 bg-blue-50/80 text-blue-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-semibold">{cfg.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Scale {cfg.scale}x &middot; JPG {Math.round(cfg.jpegQuality * 100)}%
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
              <label className="block text-xs font-medium text-slate-700">
                Output filename prefix
                <div className="mt-1 flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm">
                  <input
                    type="text"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value)}
                    className="w-44 bg-transparent text-slate-900 focus:outline-none"
                    placeholder="pdf-page"
                  />
                  <span className="text-slate-400">-01.jpg</span>
                </div>
              </label>

              <button
                type="button"
                disabled={isConverting || isInspecting}
                onClick={handleConvert}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {isConverting && <Spinner className="h-4 w-4 text-white" />}
                {isConverting
                  ? `Converting (${progress?.current || 0}/${progress?.total || fileInfo.pageCount})...`
                  : 'Convert Pages to JPG'}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {images.length > 0 && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-emerald-950">
                Converted {images.length} {images.length === 1 ? 'page' : 'pages'} to JPG
              </p>
              <span className="text-xs text-emerald-800">
                Total size: {formatBytes(images.reduce((sum, item) => sum + item.size, 0))}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="overflow-hidden rounded-lg border border-emerald-200 bg-white shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                      <img
                        src={img.url}
                        alt={`Page ${img.pageNumber}`}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {img.filename}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        Page {img.pageNumber} &middot; {img.width}&times;{img.height}px &middot;{' '}
                        {formatBytes(img.size)}
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-slate-100 px-3 py-2 flex items-center justify-between gap-2">
                    <a
                      href={img.dataUrl}
                      download={img.filename}
                      className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      Download JPG
                    </a>
                    <a
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      View
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">PDF to JPG Notes & Edge Cases</h2>
        <p>Convert slides or single pages into images for chat previews, CMS embeds, or social posts.</p>
        <p className="text-slate-600">Caveat: Text-heavy pages exported as JPEG can look soft compared to vector PDFs; raise DPI for fine print.</p>
        <div className="space-y-2 pt-1">
          <p><strong>When is JPG better than keeping PDF?</strong> When a portal or messaging app only accepts image attachments.</p>
          <p><strong>Why do small fonts blur?</strong> Low raster resolution compresses thin strokes; export at higher scale.</p>
        </div>
      </section>
    </div>
  );
}
