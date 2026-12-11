import TrustPageShell from "@/components/TrustPageShell";

export const metadata = {
  title: "Terms of Use | Picotools",
  description: "Terms and conditions for using Picotools browser utilities.",
};

export default function TermsPage() {
  return (
    <TrustPageShell title="Terms of Use">
      <p>
        Picotools utilities are provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; for
        general informational and practical use.
      </p>
      <p>
        While we aim to keep size and dimension presets accurate, online portals and application
        forms can change their file size, dimension, or format rules at any time. Always verify
        your final file meets the target portal&rsquo;s requirements before submitting.
      </p>
    </TrustPageShell>
  );
}
