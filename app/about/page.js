import TrustPageShell from "@/components/TrustPageShell";

export const metadata = {
  title: "About Picotools",
  description: "How Picotools builds focused, browser-based utilities with local processing.",
};

export default function AboutPage() {
  return (
    <TrustPageShell title="About Picotools">
      <p>
        Picotools provides focused, single-purpose browser utilities for everyday tasks such as
        resizing and compressing photos or signatures for online forms.
      </p>
      <p>
        Tools on Picotools are designed to run locally in your web browser so files are processed
        on your own device without requiring account sign-ups or backend file storage.
      </p>
    </TrustPageShell>
  );
}
