import SalaryTaxCalculator from "@/components/tools/SalaryTaxCalculator";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { tools } from "@/data/tools";
import FormPhotoResizer from "@/components/tools/FormPhotoResizer";
import JsonFormatter from "@/components/tools/JsonFormatter";
import WordCounter from "@/components/tools/WordCounter";
import Base64UrlTool from "@/components/tools/Base64UrlTool";
import PercentageCalculator from "@/components/tools/PercentageCalculator";
import PasswordGenerator from "@/components/tools/PasswordGenerator";
import UnitConverter from "@/components/tools/UnitConverter";
import PdfCompressor from "@/components/tools/PdfCompressor";

import MergePdf from "@/components/tools/MergePdf";
import SplitPdf from "@/components/tools/SplitPdf";
import PdfToJpg from "@/components/tools/PdfToJpg";
import JpgToPdf from "@/components/tools/JpgToPdf";
import RotatePdf from "@/components/tools/RotatePdf";
import DeletePdfPages from "@/components/tools/DeletePdfPages";
import AddPageNumbers from "@/components/tools/AddPageNumbers";
import WatermarkPdf from "@/components/tools/WatermarkPdf";
import ReorderPdfPages from "@/components/tools/ReorderPdfPages";
import ExtractPdfText from "@/components/tools/ExtractPdfText";
import CropPdfMargins from "@/components/tools/CropPdfMargins";
import EditPdfMetadata from "@/components/tools/EditPdfMetadata";
import InvoiceQuoteMaker from "@/components/tools/InvoiceQuoteMaker";
import ReceiptVoucherMaker from "@/components/tools/ReceiptVoucherMaker";
import OpeningHoursMaker from "@/components/tools/OpeningHoursMaker";
import QrCodeMaker from "@/components/tools/QrCodeMaker";
import PriceTagMaker from "@/components/tools/PriceTagMaker";
import PaymentPosterMaker from "@/components/tools/PaymentPosterMaker";
const COMPONENT_MAP = {
  "invoice-quote-maker": InvoiceQuoteMaker,
  "receipt-voucher-maker": ReceiptVoucherMaker,
  "opening-hours-sign": OpeningHoursMaker,
  "qr-code-maker": QrCodeMaker,
  "price-tag-maker": PriceTagMaker,
  "mpesa-payment-poster": PaymentPosterMaker,
  "edit-pdf-metadata": EditPdfMetadata,
  "crop-pdf-margins": CropPdfMargins,
  "extract-pdf-text": ExtractPdfText,
  "reorder-pdf-pages": ReorderPdfPages,
  "watermark-pdf": WatermarkPdf,
  "add-page-numbers": AddPageNumbers,
  "delete-pdf-pages": DeletePdfPages,
  "rotate-pdf": RotatePdf,
  "jpg-to-pdf": JpgToPdf,
  "pdf-to-jpg": PdfToJpg,
  "split-pdf": SplitPdf,
  "merge-pdf": MergePdf,
  "kenya-paye-calculator": SalaryTaxCalculator,
  "uk-take-home-pay-calculator": SalaryTaxCalculator,
  "australia-take-home-pay-calculator": SalaryTaxCalculator,
  "form-photo-resizer": FormPhotoResizer,
  "json-formatter": JsonFormatter,
  "word-counter": WordCounter,
  "url-base64-encoder": Base64UrlTool,
  "percentage-calculator": PercentageCalculator,
  "password-generator": PasswordGenerator,
  "unit-converter": UnitConverter,
  "pdf-compressor": PdfCompressor,
};

export function generateStaticParams() {
  return (tools || [])
    .filter((tool) => tool && typeof tool.slug === "string" && tool.slug.trim().length > 0)
    .map((tool) => ({ slug: tool.slug.trim() }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tool = (tools || []).find((item) => item && item.slug === slug);
  if (!tool) {
    return {
      title: "Tool Not Found",
      robots: { index: false, follow: false },
    };
  }
  const cleanSlug = tool.slug.trim();
  return {
    title: tool.name,
    description: tool.summary,
    alternates: {
      canonical: `/tools/${cleanSlug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ToolPage({ params }) {
  const { slug } = await params;
  const tool = tools.find((item) => item.slug === slug);
  const ToolComponent = tool ? COMPONENT_MAP[tool.slug] : null;
  const HAS_OWN_H1 = new Set(["json-formatter","word-counter","url-base64-encoder","percentage-calculator","password-generator","unit-converter","kenya-paye-calculator","uk-take-home-pay-calculator","australia-take-home-pay-calculator","pdf-compressor","form-photo-resizer"]);

  if (!tool || !ToolComponent) {
    notFound();
  }

  const otherTools = tools.filter((item) => item.slug !== tool.slug && !item.hideFromStore);

  return (
    <>
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 text-xs">
          <Link
            href="/store"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Pickotools Store</span>
          </Link>
          <span className="font-medium text-slate-400">
            {tool.category || "Browser Utility"}
          </span>
        </div>
      </div>

      {!HAS_OWN_H1.has(tool.slug) && (
        <div className="mx-auto max-w-5xl px-4 pt-6">
          <h1 className="text-2xl font-bold text-slate-950">{tool.name}</h1>
        </div>
      )}
      <ToolComponent tool={tool} />

      <section className="border-t border-slate-200 bg-white px-4 py-10 text-slate-800">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="mb-2 text-lg font-bold text-slate-950">
              How to Use {tool.name}
            </h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-600">
              {(tool.steps || []).map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>

          {(tool.faq || []).length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-950">
                Frequently Asked Questions (FAQ)
              </h2>
              <div className="space-y-3">
                {tool.faq.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="text-sm font-semibold text-slate-950">
                      {item.q}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">{item.a}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {otherTools.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-950">
                Other Tools in the Store
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {otherTools.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/tools/${other.slug}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-indigo-300 hover:bg-white"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-950">
                        {other.name}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {other.summary}
                      </div>
                    </div>
                    <ArrowRight className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-semibold text-slate-950">
                Want to see every available utility?
              </div>
              <div className="mt-0.5 text-xs text-slate-600">
                Return to the Pickotools store or search directly for a task.
              </div>
            </div>
            <Link
              href="/store"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
            >
              <span>Browse Store</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="text-xs text-slate-400">
            Last verified: {tool.lastVerified || "Dec 2026"} • Pickotools
          </div>
        </div>
      </section>
    </>
  );
}
