import TrustPageShell from "@/components/TrustPageShell";

export const metadata = {
  title: "Privacy Policy | Picotools",
  description: "Local browser processing, analytics, and advertising disclosures for Picotools.",
};

export default function PrivacyPage() {
  return (
    <TrustPageShell title="Privacy Policy">
      <p>
        <strong>Local File Processing:</strong> Images and files you select in browser tools such as
        FormSnap are processed locally in your browser. Your actual photos, signatures, and file
        contents are not uploaded to Picotools servers.
      </p>
      <p>
        <strong>Analytics &amp; Usage Metrics:</strong> Picotools may measure aggregate traffic and
        anonymized tool events (such as whether a tool action completed or a result was downloaded)
        to improve reliability and performance—without recording your files or personal inputs.
      </p>
      <p>
        <strong>Advertising &amp; Cookies:</strong> When advertising (such as Google AdSense) is
        enabled on the site, Google and its partners may use cookies or similar technologies to serve
        and measure ads in accordance with applicable privacy laws and your ad settings.
      </p>
    </TrustPageShell>
  );
}
