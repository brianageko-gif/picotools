'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { PDFDocument } from 'pdf-lib';

let pdfjsPromise = null;

async function getPdfJs() {
  if (typeof window === 'undefined') {
    throw new Error('PDF processing is only available in the browser.');
  }
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function buildOutputFilename(originalName, suffix = '-compressed') {
  const base = (originalName || 'document.pdf')
    .replace(/\.pdf$/i, '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-');
  return `${base || 'document'}${suffix}.pdf`;
}

function triggerPdfDownload(bytesOrBlob, filename) {
  const blob =
    bytesOrBlob instanceof Blob
      ? bytesOrBlob
      : new Blob([bytesOrBlob], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function inspectPdfFile(file) {
  if (!file) {
    throw new Error('Please choose a PDF file first.');
  }
  if (
    file.type !== 'application/pdf' &&
    !file.name.toLowerCase().endsWith('.pdf')
  ) {
    throw new Error('Only PDF (.pdf) files are supported.');
  }
  if (file.size === 0) {
    throw new Error('This PDF file is empty (0 bytes).');
  }

  const arrayBuffer = await file.arrayBuffer();
  const pdfjs = await getPdfJs();

  try {
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  try {
    const pdfDoc = await loadingTask.promise;
    const pageCount = pdfDoc.numPages;

    if (!pageCount || pageCount < 1) {
      throw new Error('No pages were found inside this PDF.');
    }

        return {
      name: file.name,
      size: file.size,
      pageCount,
    };
  } finally {
    await loadingTask?.destroy?.().catch(() => {});
  }
  } catch (err) {
    if (err?.name === 'PasswordException') {
      throw new Error(
        'This PDF is password-protected. Unlock it first before compressing.'
      );
    }
    throw new Error(
      err?.message || 'Unable to read this PDF. The file may be corrupted.'
    );
  }
}

const QUALITY_PROFILES = {
  light: { scale: 2.0, jpegQuality: 0.9 },
  balanced: { scale: 1.65, jpegQuality: 0.8 },
  maximum: { scale: 1.3, jpegQuality: 0.62 },
};

async function renderAndPackPdf(arrayBuffer, { scale, jpegQuality, onProgress }) {
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer.slice(0) });
  const srcPdf = await loadingTask.promise;
  const totalPages = srcPdf.numPages;

  const outPdf = await PDFDocument.create();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  try {
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      onProgress?.({
        page: pageNum,
        totalPages,
        percent: Math.round(((pageNum - 1) / totalPages) * 100),
      });

      const page = await srcPdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const renderViewport = page.getViewport({ scale });

      canvas.width = Math.max(1, Math.floor(renderViewport.width));
      canvas.height = Math.max(1, Math.floor(renderViewport.height));

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: ctx,
        viewport: renderViewport,
      }).promise;

      const jpegBlob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Canvas encoding failed.'))),
          'image/jpeg',
          jpegQuality
        );
      });

      const jpegBytes = await jpegBlob.arrayBuffer();
      const embeddedJpg = await outPdf.embedJpg(jpegBytes);

      const outPage = outPdf.addPage([baseViewport.width, baseViewport.height]);
      outPage.drawImage(embeddedJpg, {
        x: 0,
        y: 0,
        width: baseViewport.width,
        height: baseViewport.height,
      });

      page.cleanup();
    }

    onProgress?.({ page: totalPages, totalPages, percent: 100 });
    return await outPdf.save({ useObjectStreams: true });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
    await loadingTask?.destroy?.().catch(() => {});
  }
}

async function compressPdfFile(
  file,
  { mode = 'balanced', targetBytes = null, onProgress } = {}
) {
  const arrayBuffer = await file.arrayBuffer();

  if (!targetBytes) {
    const profile = QUALITY_PROFILES[mode] || QUALITY_PROFILES.balanced;
    const bytes = await renderAndPackPdf(arrayBuffer, {
      scale: profile.scale,
      jpegQuality: profile.jpegQuality,
      onProgress,
    });

    return {
      bytes,
      originalSize: file.size,
      compressedSize: bytes.byteLength,
      targetMet: true,
      appliedProfile: profile,
    };
  }

  const ladder = [
    { scale: 1.75, jpegQuality: 0.86 },
    { scale: 1.5, jpegQuality: 0.76 },
    { scale: 1.25, jpegQuality: 0.64 },
    { scale: 1.0, jpegQuality: 0.5 },
    { scale: 0.85, jpegQuality: 0.38 },
  ];

  let bestBytes = null;
  let appliedProfile = ladder[0];

  for (let i = 0; i < ladder.length; i++) {
    const step = ladder[i];
    appliedProfile = step;

    const candidate = await renderAndPackPdf(arrayBuffer, {
      scale: step.scale,
      jpegQuality: step.jpegQuality,
      onProgress: (info) => {
        onProgress?.({
          ...info,
          pass: i + 1,
          maxPasses: ladder.length,
        });
      },
    });

    if (!bestBytes || candidate.byteLength < bestBytes.byteLength) {
      bestBytes = candidate;
    }

    if (candidate.byteLength <= targetBytes) {
      break;
    }
  }

  return {
    bytes: bestBytes,
    originalSize: file.size,
    compressedSize: bestBytes.byteLength,
    targetMet: bestBytes.byteLength <= targetBytes,
    appliedProfile,
  };
}

const RELATED_TOOLS = [
  { slug: 'merge-pdf', label: 'Merge PDF' },
  { slug: 'split-pdf', label: 'Split PDF' },
  { slug: 'pdf-to-jpg', label: 'PDF to JPG' },
];

const QUALITY_OPTIONS = [
  {
    id: 'light',
    title: 'Light Compression',
    subtitle: 'High clarity · Larger file',
    detail: 'Best for detailed forms, certificates, and sharp text.',
  },
  {
    id: 'balanced',
    title: 'Balanced (Recommended)',
    subtitle: 'Good clarity · Solid reduction',
    detail: 'Ideal for email attachments, CVs, and everyday uploads.',
  },
  {
    id: 'maximum',
    title: 'Maximum Compression',
    subtitle: 'Smallest file · Lower DPI',
    detail: 'Best for strict portal upload caps and scanned documents.',
  },
];

const TARGET_PRESETS = [
  { label: '200 KB', kb: 200 },
  { label: '500 KB', kb: 500 },
  { label: '1 MB', kb: 1024 },
];

export default function PdfCompressor({
  tool = null,
  currentSlug,
  defaultTargetKb = null,
  basePath = '/tools',
}) {
  const resolvedSlug = currentSlug || tool?.slug || 'pdf-compressor';
  const resolvedTargetKb = defaultTargetKb ?? tool?.defaultTargetKb ?? null;

  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [meta, setMeta] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [strategy, setStrategy] = useState(
    resolvedTargetKb ? 'target' : 'preset'
  );
  const [qualityMode, setQualityMode] = useState('balanced');
  const [targetKb, setTargetKb] = useState(resolvedTargetKb || 500);

  const [isInspecting, setIsInspecting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  const [result, setResult] = useState(null);
  const [outputName, setOutputName] = useState('');

  const relatedItems = RELATED_TOOLS.filter((t) => t.slug !== resolvedSlug);

  async function handleFileSelect(selectedFile) {
    if (!selectedFile) return;
    setError('');
    setResult(null);
    setProgress(null);
    setIsInspecting(true);

    try {
      const info = await inspectPdfFile(selectedFile);
      setFile(selectedFile);
      setMeta(info);
      setOutputName(buildOutputFilename(selectedFile.name, '-compressed'));
    } catch (err) {
      setFile(null);
      setMeta(null);
      setError(err.message || 'Could not load PDF file.');
    } finally {
      setIsInspecting(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }

  async function handleCompress() {
    if (!file || isCompressing) return;
    setError('');
    setResult(null);
    setIsCompressing(true);
    setProgress({ page: 0, totalPages: meta?.pageCount || 1, percent: 5 });

    try {
      const numericTargetKb = Math.max(20, Number(targetKb) || 500);
      const targetBytes =
        strategy === 'target' ? numericTargetKb * 1024 : null;

      const output = await compressPdfFile(file, {
        mode: qualityMode,
        targetBytes,
        onProgress: (p) => setProgress(p),
      });

      const savedBytes = output.originalSize - output.compressedSize;
      const savedPercent =
        output.originalSize > 0
          ? Math.round((savedBytes / output.originalSize) * 100)
          : 0;

      setResult({
        ...output,
        savedBytes,
        savedPercent,
        requestedTargetBytes: targetBytes,
      });
    } catch (err) {
      setError(err.message || 'Compression failed. Please try another setting.');
    } finally {
      setIsCompressing(false);
    }
  }

  function handleDownload() {
    if (!result?.bytes) return;
    triggerPdfDownload(result.bytes, outputName || 'compressed.pdf');
  }

  async function handleDownloadOriginal() {
    if (!file) return;
    const raw = await file.arrayBuffer();
    triggerPdfDownload(new Uint8Array(raw), file.name);
  }

  function handleReset() {
    setFile(null);
    setMeta(null);
    setResult(null);
    setProgress(null);
    setError('');
    setOutputName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  const isAlreadySmallerThanTarget =
    meta &&
    strategy === 'target' &&
    meta.size <= Math.max(20, Number(targetKb) || 500) * 1024;

  const isLargerThanOriginal =
    result && result.compressedSize >= result.originalSize;

  return (
    <div className="mx-auto max-w-4xl">
      {tool?.name && (
        <div className="mb-5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {tool.name}
          </h1>
          {tool.summary && (
            <p className="mt-1.5 text-sm text-slate-600">{tool.summary}</p>
          )}
        </div>
      )}

      <nav
        aria-label="Related PDF tools"
        className="mb-5 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm"
      >
        <span className="font-medium text-slate-600">Related PDF tools:</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {relatedItems.map((toolItem) => (
            <Link
              key={toolItem.slug}
              href={`${basePath}/${toolItem.slug}`}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
            >
              {toolItem.label}
            </Link>
          ))}
        </div>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            100% Browser-Based · Files Never Leave Your Device
          </span>
          {file && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
            >
              Reset &amp; choose another PDF
            </button>
          )}
        </div>

        {!file ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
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
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-700">
              PDF
            </div>
            <p className="text-base font-semibold text-slate-800">
              {isInspecting
                ? 'Reading PDF details...'
                : 'Drop your PDF here, or click to browse'}
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Works best on scanned PDFs, image-heavy reports, and multi-page
              application bundles. Processed locally in your browser.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {meta.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">
                  Original size:{' '}
                  <span className="font-semibold text-slate-800">
                    {formatBytes(meta.size)}
                  </span>{' '}
                  · {meta.pageCount}{' '}
                  {meta.pageCount === 1 ? 'page' : 'pages'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Replace PDF
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
            </div>

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-slate-800">
                  Compression Mode
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStrategy('preset');
                      setResult(null);
                    }}
                    className={`rounded-md px-3 py-1.5 font-medium transition ${
                      strategy === 'preset'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Quality Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStrategy('target');
                      setResult(null);
                    }}
                    className={`rounded-md px-3 py-1.5 font-medium transition ${
                      strategy === 'target'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Target File Size (KB)
                  </button>
                </div>
              </div>

              {strategy === 'preset' ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {QUALITY_OPTIONS.map((opt) => {
                    const active = qualityMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setQualityMode(opt.id);
                          setResult(null);
                        }}
                        className={`rounded-xl border p-3.5 text-left transition ${
                          active
                            ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900">
                          {opt.title}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-blue-700">
                          {opt.subtitle}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-500">
                          {opt.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="target-kb-input"
                      className="text-xs font-medium text-slate-700"
                    >
                      Target max size (KB):
                    </label>
                    <input
                      id="target-kb-input"
                      type="number"
                      min={20}
                      max={50000}
                      value={targetKb}
                      onChange={(e) => {
                        setTargetKb(e.target.value);
                        setResult(null);
                      }}
                      className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {TARGET_PRESETS.map((p) => (
                        <button
                          key={p.kb}
                          type="button"
                          onClick={() => {
                            setStrategy('target');
                            setTargetKb(p.kb);
                            setResult(null);
                          }}
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            Number(targetKb) === p.kb
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {isAlreadySmallerThanTarget && (
                    <p className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      Your file ({formatBytes(meta.size)}) is already smaller
                      than {Number(targetKb)} KB. You may not need to compress
                      it further.
                    </p>
                  )}
                </div>
              )}

              <p className="mt-2.5 text-xs text-slate-500">
                Note: Local browser compression optimizes pages as tuned JPEG
                layers, which shrinks scanned and photo-rich PDFs significantly
                while flattening selectable text.
              </p>
            </div>

            {!result && (
              <div>
                <button
                  type="button"
                  onClick={handleCompress}
                  disabled={isCompressing}
                  className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCompressing
                    ? `Compressing page ${progress?.page || 1} of ${
                        progress?.totalPages || meta.pageCount
                      }...`
                    : 'Compress PDF Now'}
                </button>

                {isCompressing && progress && (
                  <div className="mt-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full bg-blue-600 transition-all duration-200"
                        style={{ width: `${progress.percent}%` }}
                      />
                    </div>
                    <p className="mt-1 text-right text-xs text-slate-500">
                      {progress.pass
                        ? `Pass ${progress.pass}/${progress.maxPasses} · `
                        : ''}
                      {progress.percent}%
                    </p>
                  </div>
                )}
              </div>
            )}

            {result && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                {isLargerThanOriginal ? (
                  <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                    <p className="font-semibold">
                      This PDF is already tightly optimized.
                    </p>
                    <p className="mt-1">
                      Re-encoding produced {formatBytes(result.compressedSize)}{' '}
                      compared to your original{' '}
                      {formatBytes(result.originalSize)}. Try{' '}
                      <strong>Maximum Compression</strong> or keep your original
                      file below.
                    </p>
                  </div>
                ) : (
                  <div className="mb-4 grid grid-cols-3 gap-3 rounded-lg border border-emerald-200 bg-emerald-50/80 p-3.5 text-center">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        Original
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-800">
                        {formatBytes(result.originalSize)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        Compressed
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-emerald-700">
                        {formatBytes(result.compressedSize)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        Saved
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-emerald-700">
                        {result.savedPercent}% ({formatBytes(result.savedBytes)})
                      </p>
                    </div>
                  </div>
                )}

                {result.requestedTargetBytes && !result.targetMet && (
                  <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    Reached {formatBytes(result.compressedSize)} at maximum
                    readable compression (target was{' '}
                    {formatBytes(result.requestedTargetBytes)}).
                  </p>
                )}

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    aria-label="Output filename"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700"
                  >
                    Download Compressed PDF
                  </button>
                  {isLargerThanOriginal && (
                    <button
                      type="button"
                      onClick={handleDownloadOriginal}
                      className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Keep Original
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2 text-slate-600">
                    <span>Next step:</span>
                    <Link
                      href={`${basePath}/merge-pdf`}
                      className="font-medium text-blue-700 hover:underline"
                    >
                      Merge with another PDF
                    </Link>
                    <span>·</span>
                    <Link
                      href={`${basePath}/sign-pdf`}
                      className="font-medium text-blue-700 hover:underline"
                    >
                      Sign PDF
                    </Link>
                    <span>·</span>
                    <Link
                      href={`${basePath}/add-page-numbers-to-pdf`}
                      className="font-medium text-blue-700 hover:underline"
                    >
                      Add Page Numbers
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="font-semibold text-slate-700 hover:text-slate-950"
                  >
                    Compress another PDF →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">PDF Compressor Notes & Edge Cases</h2>
        <p>Reduce attachment sizes for email limits and portals by tuning raster resampling and stream cleanup.</p>
        <p className="text-slate-600">Caveat: Aggressive image compression can blur fine text or diagrams; compare a preview before deleting the source PDF.</p>
        <div className="space-y-2 pt-1">
          <p><strong>Why did a scanned PDF shrink more than a text PDF?</strong> Embedded photos carry most of the bytes, whereas vector text is already compact.</p>
          <p><strong>Does compression remove digital signatures?</strong> Rewriting PDF streams can invalidate existing signatures, so verify signed files.</p>
        </div>
      </section>
    </div>
  );
}
