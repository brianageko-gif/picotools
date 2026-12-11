import TrustPageShell from "@/components/TrustPageShell";

export const metadata = {
  title: "Contact Picotools",
  description: "How to reach Picotools with feedback, bug reports, or preset updates.",
};

export default function ContactPage() {
  return (
    <TrustPageShell title="Contact Picotools">
      <p>
        Spotted a bug on a mobile browser, an outdated portal preset, or have a suggestion for a
        new utility?
      </p>
      <p>
        You can reach the Picotools maintainer at{" "}
        <a
          href="mailto:hello@picotools.example"
          className="text-emerald-700 underline font-medium"
        >
          hello@picotools.example
        </a>{" "}
        (replace with your active contact email before publishing).
      </p>
    </TrustPageShell>
  );
}
