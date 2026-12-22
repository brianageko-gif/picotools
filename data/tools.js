export const tools = [
  {
    slug: "Combine multiple PDF files in your chosen sequence directly inside your browser tab without uploading documents to external servers.",
    name: "Photo & Signature Resizer",
    shortName: "Photo & Signature Resizer",
    category: "Image & Forms",
    summary:
      "Resize and compress application photos and signatures to a target KB limit, pixel size, and format right in your browser.",
    keywords: [
      "compress image",
      "resize photo",
      "photo size",
      "signature size",
      "passport photo",
      "kb reducer",
      "compress to 50kb",
      "compress to 100kb",
      "compress to 200kb",
      "form photo"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
    presets: [
      {
        id: "under-50kb",
        label: "Under 50 KB (JPG)",
        targetKB: 50,
        maxWidth: 800,
        maxHeight: 800,
        format: "image/jpeg",
        note: "Fits strict signature or small portal photo caps.",
        lastVerified: "Dec 2026",
      },
      {
        id: "under-100kb",
        label: "Under 100 KB (JPG)",
        targetKB: 100,
        maxWidth: 1200,
        maxHeight: 1200,
        format: "image/jpeg",
        note: "Common cap for online application and registration portals.",
        lastVerified: "Dec 2026",
      },
      {
        id: "under-200kb",
        label: "Under 200 KB (JPG)",
        targetKB: 200,
        maxWidth: 1600,
        maxHeight: 1600,
        format: "image/jpeg",
        note: "Keeps crisp detail while staying under 200 KB.",
        lastVerified: "Dec 2026",
      },
      {
        id: "passport-35x45-100kb",
        label: "35×45 mm Passport (~100 KB)",
        targetKB: 100,
        width: 413,
        height: 531,
        format: "image/jpeg",
        note: "35×45 mm at 300 DPI is 413×531 px; verify your form's exact pixel or ratio rules before uploading.",
        lastVerified: "Dec 2026",
      }
],
            steps: [
      "Upload your application photo or scanned signature, then pick a target preset (50 KB, 100 KB, or 200 KB) or custom dimensions.",
      "Adjust aspect framing and JPEG quality until the preview stays legible under your portal's upload cap.",
      "Download the resized file and verify pixel dimensions before submitting your form.",
    ],
            faq: [
      { q: "Does resizing preserve aspect ratio and portal dimensions?", a: "Yes. Lock proportions to avoid stretching, or set exact pixel dimensions and file-size caps required by application forms." },
      { q: "Can I customize business details before printing or sharing?", a: "Yes. Edit your shop name, contact info, and layout options, then verify readability at actual print size." },
      { q: "Which format works best for counter printouts vs. messaging?", a: "Use crisp high-resolution PNG or PDF for counter displays, and lighter images for quick mobile sharing." },
      { q: "Is my payment or business info saved externally?", a: "No. Layouts and text are composed locally in your browser session." },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "json-formatter",
    name: "JSON Formatter",
    shortName: "JSON Formatter",
    category: "Developer & Data",
    summary:
      "Format, minify, and validate JSON payloads with clear error feedback and one-click copy right in your browser.",
    keywords: [
      "json formatter",
      "format json",
      "beautify json",
      "minify json",
      "validate json",
      "json validator",
      "pretty print json"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
        steps: [
      "Paste or load raw JSON into the editor, then choose pretty-print indentation or minify mode.",
      "Inspect any syntax error line hints—such as trailing commas, unquoted keys, or mismatched braces—and fix the payload.",
      "Copy the formatted output or validate schema structure before pasting into APIs or config files.",
    ],
        faq: [
      {
        q: "Why does valid-looking JavaScript object literal fail JSON formatting?",
        a: "Strict JSON requires double quotes around keys and strings, no trailing commas, and no comments or unquoted functions.",
      },
      {
        q: "When should I minify instead of pretty-printing?",
        a: "Minify when embedding payloads in query strings, logs, or compact fixtures; pretty-print when diffing responses or debugging nested objects.",
      },
      {
        q: "Does formatting preserve large integer precision?",
        a: "Very large 64-bit IDs can lose precision if parsed into standard IEEE-754 numbers, so verify IDs in raw text when working with database snowflakes.",
      },
      {
        q: "Are API payloads or tokens sent to a server?",
        a: "No. Parsing and formatting run locally in your browser.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "word-counter",
    name: "Word Counter",
    shortName: "Word Counter",
    category: "Text & Writing",
    summary:
      "Count words, characters with and without spaces, sentences, paragraphs, reading/speaking time, and top words right in your browser.",
    keywords: [
      "word counter",
      "character counter",
      "count words",
      "word count",
      "letter count",
      "reading time calculator",
      "essay word count",
      "character count without spaces"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
        steps: [
      "Paste or type your draft into the text area to track words, characters, sentences, and paragraphs in real time.",
      "Compare the live count against your target limit—such as meta descriptions, essays, captions, or application prompts.",
      "Use reading-time estimates to pace scripts or articles before publishing.",
    ],
        faq: [
      {
        q: "Why do word counts sometimes differ slightly between editors?",
        a: "Tools vary on how they treat hyphenated compounds, em-dashes, contractions, numbers, and Markdown syntax.",
      },
      {
        q: "What is the difference between character count with and without spaces?",
        a: "Forms and SMS/ad slots often count spaces toward the cap, whereas academic or translation billing sometimes measures characters excluding whitespace.",
      },
      {
        q: "How is reading time estimated?",
        a: "It divides total words by a typical adult reading speed (around 200–225 words per minute); technical copy usually takes longer.",
      },
      {
        q: "Is my draft stored or uploaded?",
        a: "No. Counting runs locally in your browser tab.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "url-base64-encoder",
    name: "Base64 & URL Encoder",
    shortName: "Base64 & URL Encoder",
    category: "Developer & Data",
    summary:
      "Encode and decode UTF-8 Base64 strings and URL query components in your browser with byte counts, error checks, and one-click swap.",
    keywords: [
      "base64 encode",
      "base64 decode",
      "url encode",
      "url decode",
      "urlencode",
      "urldecode",
      "encodeuri",
      "base64 converter"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
        steps: [
      "Select Encode or Decode and choose URL encoding or Base64/Base64URL depending on where the string will travel.",
      "Enter your text, token, or query parameter and verify special characters convert without truncation.",
      "Copy the encoded output or inspect the decoded UTF-8 string.",
    ],
        faq: [
      {
        q: "What is the difference between standard Base64 and Base64URL?",
        a: "Base64URL replaces + and / with - and _ (and often omits = padding) so payloads stay safe inside URLs and filenames without double-encoding.",
      },
      {
        q: "When should I use percent-encoding instead of Base64?",
        a: "Use URL percent-encoding for query parameters and form values; use Base64 when wrapping binary data or opaque text blobs.",
      },
      {
        q: "Why does decoding fail on non-ASCII or truncated strings?",
        a: "Missing padding, line breaks inside pasted blocks, or non-UTF-8 byte sequences can trigger decode errors.",
      },
      {
        q: "Does encoding happen on a remote server?",
        a: "No. All encoding and decoding happens locally in your browser.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    shortName: "Percentage Calculator",
    category: "Everyday Math",
    summary:
      "Calculate percentages of a number, percentage shares, and percentage increases or decreases with instant add/subtract totals and quick presets.",
    keywords: [
      "percentage calculator",
      "percent of a number",
      "percentage change",
      "percentage increase",
      "percentage decrease",
      "discount calculator",
      "what percent is x of y"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
        steps: [
      "Pick the calculation mode you need: percentage of a value, percentage change/difference, or reverse base calculation.",
      "Enter the known numbers and units, making sure both values share the same baseline.",
      "Review the resulting delta or ratio and copy it for spreadsheets, invoices, or reports.",
    ],
        faq: [
      {
        q: "Why isn't a 20% drop followed by a 20% gain back to the original number?",
        a: "Percentage changes are relative to the current base: 100 minus 20% is 80, and 80 plus 20% is 96.",
      },
      {
        q: "How is percentage change different from percentage difference?",
        a: "Percentage change measures movement from an old value to a new value; percentage difference compares two values symmetrically using their average.",
      },
      {
        q: "How should I handle discounts and tax-inclusive totals?",
        a: "Apply discounts to the pre-tax subtotal first unless a specific jurisdiction or contract defines tax on gross list price.",
      },
      {
        q: "Are my figures saved anywhere?",
        a: "No. Calculations run client-side in your browser.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    shortName: "Password Generator",
    category: "Security & Utilities",
    summary:
      "Generate strong random passwords and PINs locally in your browser with length controls, character filters, strength & entropy stats, batch output, and .txt export.",
    keywords: [
      "password generator",
      "random password",
      "strong password",
      "pin generator",
      "bulk password generator",
      "password strength"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
        steps: [
      "Set the desired length and toggle character classes (uppercase, lowercase, digits, symbols) to match the target service rules.",
      "Generate a fresh candidate and check that it avoids ambiguous characters if you need to transcribe it manually.",
      "Copy it directly into your password manager and clear clipboard history if needed.",
    ],
        faq: [
      {
        q: "Why does length matter more than clever substitutions?",
        a: "Entropy grows exponentially with length; a longer random string resists brute-force guessing far better than replacing 'e' with '3'.",
      },
      {
        q: "Should I disable symbols for legacy portals?",
        a: "Only when a form explicitly rejects punctuation—otherwise keep a broad set and store the credential in a password manager.",
      },
      {
        q: "Are generated passwords logged or transmitted?",
        a: "No. Generation uses browser randomness locally and is never sent over the network.",
      },
      {
        q: "How often should I rotate unique passwords?",
        a: "Prioritize immediate rotation after a breach or shared-access change rather than forcing frequent low-value resets that encourage reuse.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    shortName: "Unit Converter",
    category: "Everyday Math",
    summary:
      "Convert length, weight, temperature, cooking volume, area, and data storage units in your browser with side-by-side equivalents, presets, and one-click copy.",
    keywords: [
      "unit converter",
      "convert cm to inches",
      "kg to lbs",
      "celsius to fahrenheit",
      "meters to feet",
      "cups to ml",
      "measurement converter"
],
    theme: {
      pageBg: "bg-slate-50 text-slate-900",
      cardBg: "bg-white border-slate-200",
      badgeClass: "bg-indigo-600 text-white",
      accentText: "text-indigo-700",
      primaryBtn: "bg-indigo-600 hover:bg-indigo-500 text-white",
      pillActive: "bg-indigo-600 text-white border-indigo-600",
      pillIdle: "bg-white text-slate-700 border-slate-300 hover:border-indigo-400",
    },
        steps: [
      "Choose the measurement category (length, weight, volume, temperature, speed, or data units).",
      "Enter the source value and select the input and target units to see the converted figure immediately.",
      "Double-check rounding precision before using the value in engineering, shipping, or recipes.",
    ],
        faq: [
      {
        q: "Why do storage conversions sometimes differ between KB/MB and KiB/MiB?",
        a: "Decimal SI units use powers of 1,000 (common in networking and drive specs), while binary IEC units use 1,024 (common in RAM and OS reporting).",
      },
      {
        q: "Can I convert temperature deltas the same way as temperatures?",
        a: "No. Converting 20 °C to °F uses an offset, whereas a temperature difference of 20 °C equals a 36 °F change.",
      },
      {
        q: "Are imperial and metric conversions exact?",
        a: "Many are exact by definition (such as 1 inch = 25.4 mm), while repeating decimals are rounded for display.",
      },
      {
        q: "Does the converter work offline after loading?",
        a: "Yes. Unit math runs locally in your browser without server round-trips.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "kenya-paye-calculator",
    name: "Kenya Net Salary (PAYE) Calculator 2026",
    shortName: "PAYE Calc",
    category: "Salary & Tax",
    summary:
      "Work out your Kenya take-home pay after PAYE, NSSF, SHIF and the Housing Levy, or find the gross salary needed for a target net pay.",
    keywords: [
      "kenya net salary calculator",
      "paye calculator kenya",
      "net to gross salary kenya",
      "salary after tax kenya",
      "shif nssf housing levy calculator",
      "take home pay kenya",
      "gross to net kenya"
],
        steps: [
      "Choose Gross to Net, or Net to Gross if you already have a target take-home amount.",
      "Enter gross monthly pay, then add recurring deductions such as SACCO contributions, pension top-ups, or loan repayments.",
      "Check NSSF, SHIF, Affordable Housing Levy, and PAYE after personal relief, then copy the breakdown for payslip checks.",
    ],
        faq: [
      {
        q: "Which deductions are included?",
        a: "NSSF at 6% of pay up to KES 108,000, SHIF at 2.75% with a KES 300 minimum, the 1.5% Affordable Housing Levy, and PAYE with KES 2,400 monthly personal relief.",
      },
      {
        q: "How does Net to Gross differ from Gross to Net?",
        a: "Gross to Net subtracts statutory deductions and PAYE from your salary. Net to Gross solves backward for the gross figure needed to hit your target deposit, which is useful when negotiating offers.",
      },
      {
        q: "Are non-cash benefits or bonuses handled the same way?",
        a: "One-off bonuses, overtime, and taxable benefits can shift your marginal bracket or relief timing, so treat them separately from base salary.",
      },
      {
        q: "Is this the official KRA figure?",
        a: "No. It is an estimate based on published rates. Your payroll office may apply extra reliefs or allowances, so confirm with them.",
      },
      {
        q: "Do my numbers leave my device?",
        a: "No. The calculation runs in your browser and nothing is uploaded.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "uk-take-home-pay-calculator",
    name: "UK Take-Home Pay Calculator 2026/27",
    shortName: "UK Pay Calc",
    category: "Salary & Tax",
    summary:
      "Work out your UK take-home pay after income tax, National Insurance and student loan repayments for 2026/27, or find the salary needed for a target net pay.",
    keywords: ["uk take home pay calculator", "uk salary calculator", "uk income tax calculator", "national insurance calculator", "student loan repayment calculator uk", "gross to net uk", "net to gross uk"],
        steps: [
      "Select Gross to Net or Net to Gross depending on whether you know your annual salary or target take-home pay.",
      "Enter your income and optional adjustments such as student loan plan or pension contribution percentage.",
      "Review the breakdown of Income Tax, National Insurance, and net pay across annual, monthly, and weekly views.",
    ],
        faq: [
      {
        q: "What deductions are included for 2026/27?",
        a: "Standard UK Income Tax bands (with Personal Allowance where applicable), Class 1 National Insurance, and optional student loan repayments.",
      },
      {
        q: "Does this cover Scottish income tax rates?",
        a: "No. The default calculation uses England, Wales, and Northern Ireland bands; Scottish residents have different thresholds and rates.",
      },
      {
        q: "How do pension contributions affect take-home pay?",
        a: "Salary sacrifice or relief-at-source pension contributions reduce your taxable pay, which lowers the income tax you pay compared with gross-only estimates.",
      },
      {
        q: "Is my salary data sent to a server?",
        a: "No. All calculations run locally in your browser.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    slug: "australia-take-home-pay-calculator",
    name: "Australia Take-Home Pay Calculator 2026-27",
    shortName: "AU Pay Calc",
    category: "Salary & Tax",
    summary:
      "Work out your Australian take-home pay after income tax and the Medicare levy for 2026-27, or find the salary needed for a target net pay.",
    keywords: ["australia take home pay calculator", "australian tax calculator", "australia salary calculator", "medicare levy calculator", "gross to net australia", "net to gross australia", "income tax calculator australia 2026-27"],
        steps: [
      "Choose Gross to Net or Net to Gross and enter your salary along with the pay frequency (annual, monthly, fortnightly, or weekly).",
      "Toggle applicable options such as Medicare levy considerations or private health cover if relevant to your estimate.",
      "Inspect the breakdown of income tax, Medicare levy, and final take-home pay, then copy the summary for budgeting.",
    ],
        faq: [
      {
        q: "Which tax year rates does this calculator use?",
        a: "It uses published Australian resident income tax thresholds and the standard Medicare levy rate for 2026-27.",
      },
      {
        q: "Does it include superannuation or HECS-HELP repayments?",
        a: "Superannuation is typically paid on top of base salary unless you have a total-package contract. Confirm HECS-HELP/STSL repayments with your payroll team or the ATO.",
      },
      {
        q: "Is this an official ATO calculation?",
        a: "No. It is an educational estimate for planning and offer comparison; individual offsets, rebates, and residency rules can change your final figure.",
      },
      {
        q: "Are my income figures uploaded anywhere?",
        a: "No. Everything is calculated strictly inside your browser.",
      },
    ],
    lastVerified: "Dec 2026",
  },
  {
    "slug": "pdf-compressor",
    "name": "PDF Compressor",
    "shortName": "PDF Compressor",
    "category": "PDF Tools",
    "summary": "Compress PDF files locally in your browser using quality presets or a target KB size limit.",
    "keywords": [
      "compress pdf",
      "reduce pdf size",
      "pdf compressor",
      "shrink pdf",
      "pdf size reducer"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file into the compressor.",
      "Choose a quality preset or switch to Target File Size (KB).",
      "Click Compress PDF Now, check the size savings, and download your file."
    ],
    "faq": [
      { q: "Are my PDF files uploaded to a server?", a: "No. All rendering and compression run locally in your browser using pdfjs-dist and pdf-lib." },
      { q: "Which PDFs compress best?", a: "Scanned documents, photo-heavy PDFs, and large application bundles see the biggest size reduction." },
      { q: "What is the main limit to watch in PDF Compressor?", a: "Local WebAssembly compression avoids round-trip uploads." },
      { q: "How do you troubleshoot PDF Compressor errors?", a: "Encrypted PDFs need unlocking prior to shrinking." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "merge-pdf",
    "name": "Merge PDF",
    "shortName": "Merge PDF",
    "category": "PDF Tools",
    "summary": "Combine multiple PDF files into a single document locally in your browser.",
    "keywords": [
      "merge pdf",
      "combine pdf files",
      "join pdf online free",
      "merge pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop two or more PDF files.",
      "Reorder files with Up/Down or remove any unwanted file.",
      "Set an output filename and click Merge PDFs Now to download."
    ],
    "faq": [
      { q: "Are my PDF files uploaded when merging?", a: "Combine PDFs in your chosen order inside the browser." },
      { q: "What is the main limit to watch in Merge PDF?", a: "Bookmarks stay intact when source files are unencrypted." },
      { q: "How do you troubleshoot Merge PDF errors?", a: "Mixed page sizes keep their original dimensions." },
      { q: "Any quick tip before finishing Merge PDF?", a: "Drag rows to fix sequence before exporting." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "split-pdf",
    "name": "Split PDF",
    "shortName": "Split PDF",
    "category": "PDF Tools",
    "summary": "Extract specific PDF page ranges or split every page into separate PDFs locally in your browser.",
    "keywords": [
      "split pdf",
      "extract pdf pages",
      "split pdf into separate pages",
      "pdf splitter online free"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file into the splitter.",
      "Choose page ranges (such as 1-3, 5) or split every page into separate PDFs.",
      "Click Extract Pages Now or Split Into PDFs to download your files."
    ],
    "faq": [
      { q: "Can I extract non-consecutive pages from a PDF?", a: "Yes. Enter comma-separated pages and ranges like 1-2, 4, 7-9." },
      { q: "What is the main limit to watch in Split PDF?", a: "Use comma-separated intervals like 1-3,7." },
      { q: "How do you troubleshoot Split PDF errors?", a: "Empty ranges usually mean out-of-bounds numbers." },
      { q: "Any quick tip before finishing Split PDF?", a: "Rename output files to match each section." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "pdf-to-jpg",
    "name": "PDF to JPG",
    "shortName": "PDF to JPG",
    "category": "PDF Tools",
    "summary": "Convert PDF pages into high-clarity JPG images locally in your browser.",
    "keywords": [
      "pdf to jpg",
      "convert pdf to jpeg",
      "pdf pages to jpg online free",
      "pdf to image converter"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Pick a clarity preset and optional filename prefix.",
      "Click Convert Pages to JPG and download individual JPG files."
    ],
    "faq": [
      { q: "Does PDF to JPG upload my document to a server?", a: "No. Pages are rendered onto an HTML canvas and encoded as JPEG directly in your browser." },
      { q: "What is the main limit to watch in PDF to JPG?", a: "Pick 150 DPI for screens or 300 DPI for print." },
      { q: "How do you troubleshoot PDF to JPG errors?", a: "Multi-page documents export as separate image files." },
      { q: "Any quick tip before finishing PDF to JPG?", a: "Switch to PNG when sharp diagrams matter." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "jpg-to-pdf",
    "name": "JPG to PDF",
    "shortName": "JPG to PDF",
    "category": "PDF Tools",
    "summary": "Convert JPG and PNG images into a single PDF document locally in your browser.",
    "keywords": [
      "jpg to pdf",
      "image to pdf converter",
      "combine jpg into pdf free",
      "png to pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop JPG or PNG images.",
      "Reorder pages and choose Fit to Image, A4, or Letter.",
      "Click Create PDF Now and download your PDF."
    ],
    "faq": [
      { q: "Are my images uploaded to a server when converting to PDF?", a: "No. Images are embedded into the PDF directly in your browser using pdf-lib." },
      { q: "What is the main limit to watch in JPG to PDF?", a: "Portrait EXIF tags are normalized before layout." },
      { q: "How do you troubleshoot JPG to PDF errors?", a: "Trim excess borders so margins stay balanced." },
      { q: "Any quick tip before finishing JPG to PDF?", a: "Check orientation before combining receipts." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "rotate-pdf",
    "name": "Rotate PDF",
    "shortName": "Rotate PDF",
    "category": "PDF Tools",
    "summary": "Rotate all pages or specific page ranges in a PDF by 90, 180, or 270 degrees locally in your browser.",
    "keywords": [
      "rotate pdf",
      "rotate pdf pages online free",
      "turn pdf 90 degrees",
      "rotate pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Choose a rotation angle (90°, 180°, or 270°) and all or specific pages.",
      "Click Rotate Now and download your rotated PDF."
    ],
    "faq": [
      { q: "Can I rotate only a single page or range in a multi-page PDF?", a: "Yes. Choose Specific Pages and enter page numbers or ranges such as 1, 3-5." },
      { q: "What is the main limit to watch in Rotate PDF?", a: "Saved rotation persists in the exported PDF." },
      { q: "How do you troubleshoot Rotate PDF errors?", a: "Clear viewer cache if an old angle still shows." },
      { q: "Any quick tip before finishing Rotate PDF?", a: "Apply per-page angles for mixed scans." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "delete-pdf-pages",
    "name": "Delete PDF Pages",
    "shortName": "Delete PDF Pages",
    "category": "PDF Tools",
    "summary": "Remove specific pages or page ranges from a PDF locally in your browser.",
    "keywords": [
      "delete pdf pages",
      "remove pages from pdf",
      "delete page range from pdf online free",
      "remove pdf pages locally"
    ],
    "steps": [
      "Select or drag-and-drop a multi-page PDF file.",
      "Enter page numbers or ranges to remove (such as 2 or 3-5).",
      "Click Remove Selected Pages and download your updated PDF."
    ],
    "faq": [
      { q: "Can I remove multiple separate pages or ranges at once?", a: "Yes. Enter comma-separated page numbers and ranges like 2, 4-6." },
      { q: "What is the main limit to watch in Delete PDF Pages?", a: "Cross-references update automatically on save." },
      { q: "How do you troubleshoot Delete PDF Pages errors?", a: "Keep a backup copy before deleting sections." },
      { q: "Any quick tip before finishing Delete PDF Pages?", a: "Verify total page count after export." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "add-page-numbers",
    "name": "Add Page Numbers",
    "shortName": "Add Page Numbers",
    "category": "PDF Tools",
    "summary": "Add customizable page numbers to PDF documents locally in your browser.",
    "keywords": [
      "add page numbers to pdf",
      "number pdf pages online free",
      "page numbering pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Choose position, format, starting number, and font size.",
      "Click Add Page Numbers Now and download your numbered PDF."
    ],
    "faq": [
      { q: "Can I start numbering from a number other than 1?", a: "Yes. Set Start number at to any positive number before generating the PDF." },
      { q: "What is the main limit to watch in Add Page Numbers?", a: "Offset margins so numbers clear body text." },
      { q: "How do you troubleshoot Add Page Numbers errors?", a: "Skip cover sheets using start-page settings." },
      { q: "Any quick tip before finishing Add Page Numbers?", a: "Confirm alignment on a test printout." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "watermark-pdf",
    "name": "Watermark PDF",
    "shortName": "Watermark PDF",
    "category": "PDF Tools",
    "summary": "Add text watermarks like CONFIDENTIAL or DRAFT to PDF pages locally in your browser.",
    "keywords": [
      "watermark pdf",
      "add watermark to pdf online free",
      "stamp text on pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Enter watermark text or pick a preset, then adjust angle, size, and opacity.",
      "Click Apply Watermark Now and download your watermarked PDF."
    ],
    "faq": [
      { q: "Does watermarks processing happen on a server?", a: "No. Watermarks are drawn directly onto the PDF pages in your browser with pdf-lib." },
      { q: "What is the main limit to watch in Watermark PDF?", a: "Adjust opacity so body copy stays legible." },
      { q: "How do you troubleshoot Watermark PDF errors?", a: "Tile diagonally for draft or confidential copies." },
      { q: "Any quick tip before finishing Watermark PDF?", a: "Export a sample page before full batching." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "reorder-pdf-pages",
    "name": "Reorder PDF Pages",
    "shortName": "Reorder PDF Pages",
    "category": "PDF Tools",
    "summary": "Rearrange page order in a PDF using thumbnail previews locally in your browser.",
    "keywords": [
      "reorder pdf pages",
      "rearrange pdf pages online free",
      "change pdf page order locally"
    ],
    "steps": [
      "Select or drag-and-drop a multi-page PDF file.",
      "Move pages earlier or later, or reverse the page order.",
      "Click Save Reordered PDF and download your updated file."
    ],
    "faq": [
      { q: "Can I reverse all pages of a PDF in one click?", a: "Yes. Use Reverse Order above the page thumbnails to flip the full sequence." },
      { q: "What is the main limit to watch in Reorder PDF Pages?", a: "Reorder chapters without re-exporting from Word." },
      { q: "How do you troubleshoot Reorder PDF Pages errors?", a: "Watch for missing dividers between sections." },
      { q: "Any quick tip before finishing Reorder PDF Pages?", a: "Download and scan thumbnails one last time." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "extract-pdf-text",
    "name": "Extract PDF Text",
    "shortName": "Extract PDF Text",
    "category": "PDF Tools",
    "summary": "Extract selectable text from PDF documents into a TXT file or copy it locally in your browser.",
    "keywords": [
      "extract pdf text",
      "pdf to text converter",
      "copy text from pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Choose whether to include page dividers and set an output filename.",
      "Click Extract Text Now to copy or download as .TXT."
    ],
    "faq": [
      { q: "Does Extract PDF Text work on scanned image-only PDFs?", a: "It extracts selectable embedded PDF text locally in your browser without server uploads." },
      { q: "What is the main limit to watch in Extract PDF Text?", a: "Multi-column layouts may need manual pasting." },
      { q: "How do you troubleshoot Extract PDF Text errors?", a: "Scanned image PDFs require OCR beforehand." },
      { q: "Any quick tip before finishing Extract PDF Text?", a: "Spot-check currency symbols and decimals." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "crop-pdf-margins",
    "name": "Crop PDF Margins",
    "shortName": "Crop PDF Margins",
    "category": "PDF Tools",
    "summary": "Trim top, bottom, left, and right PDF page margins locally in your browser.",
    "keywords": [
      "crop pdf margins",
      "trim pdf pages online free",
      "crop pdf locally"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Set top, bottom, left, and right trim values in points and preview the frame.",
      "Click Crop Margins Now and download your cropped PDF."
    ],
    "faq": [
      { q: "Does Crop PDF Margins apply to every page in the PDF?", a: "Yes. The crop box is updated across all pages locally in your browser using pdf-lib." },
      { q: "What is the main limit to watch in Crop PDF Margins?", a: "Leave bleed room when preparing print sheets." },
      { q: "How do you troubleshoot Crop PDF Margins errors?", a: "Crop boxes stay non-destructive until export." },
      { q: "Any quick tip before finishing Crop PDF Margins?", a: "Compare before-and-after previews on dense pages." },
    ],
    "lastVerified": "Dec 2026"
  },
  {
    "slug": "edit-pdf-metadata",
    "name": "Edit PDF Metadata",
    "shortName": "Edit PDF Metadata",
    "category": "PDF Tools",
    "summary": "View and edit PDF metadata fields like Title, Author, Subject, and Keywords locally in your browser.",
    "keywords": [
      "edit pdf metadata",
      "change pdf author and title",
      "pdf properties editor locally"
    ],
    "steps": [
      "Select or drag-and-drop a PDF file.",
      "Edit or clear Title, Author, Subject, Keywords, Creator, or Producer.",
      "Click Save Metadata Now and download your updated PDF."
    ],
    "faq": [
      { q: "Can I clear existing metadata fields like Author or Producer?", a: "Yes. Clear any field or click Clear all fields, then save to download a clean PDF." },
      { q: "What is the main limit to watch in Edit PDF Metadata?", a: "Stripping stale producer tags tidies exports." },
      { q: "How do you troubleshoot Edit PDF Metadata errors?", a: "Some portals ignore custom XMP fields." },
      { q: "Any quick tip before finishing Edit PDF Metadata?", a: "Re-open properties to confirm saved metadata." },
    ],
    "lastVerified": "Dec 2026"
  }
,
  {
    "slug": "mpesa-payment-poster",
    "name": "M-Pesa Payment Poster Generator",
    "shortName": "Payment Poster",
    "category": "Business Print Studio",
    "summary": "Create printable M-Pesa Till, Paybill, Pochi la Biashara, and Send Money posters in your browser.",
    "keywords": [
      "mpesa till poster",
      "paybill poster generator",
      "pochi la biashara poster",
      "lipa na mpesa banner",
      "business print studio"
    ],
    "steps": [
      "Choose Buy Goods Till, Paybill, Pochi la Biashara, or Send Money.",
      "Enter your business name, number, optional account/confirm name, and print size.",
      "Download a high-resolution PNG or print directly."
    ],
    "faq": [
      { q: "Are my payment details uploaded to a server?", a: "No. Everything renders locally in your browser using HTML5 Canvas." },
      { q: "What is the main limit to watch in M-Pesa Payment Poster Generator?", a: "Confirm digits twice before printing for customers." },
      { q: "How do you troubleshoot M-Pesa Payment Poster Generator errors?", a: "High-contrast layouts read better under glare." },
      { q: "Any quick tip before finishing M-Pesa Payment Poster Generator?", a: "Test scanning the QR code with a phone." },
    ],
    "lastVerified": "Dec 2026"
  }
,
  {
    "slug": "price-tag-maker",
    "name": "Price Tag & Shelf Label Maker",
    "shortName": "Price Tags",
    "category": "Business Print Studio",
    "summary": "Create printable product price tags and 6-up A4 shelf labels with promo badges and SKU codes.",
    "keywords": [
      "price tag maker",
      "shelf label generator",
      "printable price labels",
      "shop price tags kes",
      "business print studio"
    ],
    "steps": [
      "Enter your shop name, currency, and product prices or units.",
      "Choose a tag style and toggle Promo badge on discounted items.",
      "Download a single tag or print a 6-label A4 sheet."
    ],
    "faq": [
      { q: "Can I print multiple price tags on one A4 page?", a: "Yes. Select A4 Print Sheet (6 Tags) and add up to 6 items to print and cut on a single page." },
      { q: "What is the main limit to watch in Price Tag & Shelf Label Maker?", a: "Include currency codes to prevent checkout mixups." },
      { q: "How do you troubleshoot Price Tag & Shelf Label Maker errors?", a: "Leave breathing room around barcodes and SKUs." },
      { q: "Any quick tip before finishing Price Tag & Shelf Label Maker?", a: "Regenerate sheets whenever supplier costs shift." },
    ],
    "lastVerified": "Dec 2026"
  }
,
  {
    "slug": "qr-code-maker",
    "name": "QR Code Maker for Business",
    "shortName": "QR Code Maker",
    "category": "Business Print Studio",
    "summary": "Generate printable QR counter cards for website links, WhatsApp chats, and payment details in your browser.",
    "keywords": [
      "qr code generator",
      "whatsapp qr code",
      "business qr code poster",
      "payment qr code",
      "business print studio"
    ],
    "steps": [
      "Choose Website / Link, WhatsApp Chat, or Payment Details.",
      "Enter your link, WhatsApp number and message, or payment details and card title.",
      "Download a crisp PNG or print the counter card directly."
    ],
    "faq": [
      { q: "Does this QR code require an external API or account?", a: "No. The QR matrix and printable counter card are generated locally inside your browser." },
      { q: "What is the main limit to watch in QR Code Maker for Business?", a: "Higher error correction tolerates minor scuffs." },
      { q: "How do you troubleshoot QR Code Maker for Business errors?", a: "Keep payloads short for faster camera focus." },
      { q: "Any quick tip before finishing QR Code Maker for Business?", a: "Verify destination links on iOS and Android." },
    ],
    "lastVerified": "Dec 2026"
  }
,
  {
    "slug": "opening-hours-sign",
    "name": "Opening Hours & Shop Notice Sign Maker",
    "shortName": "Opening Hours",
    "category": "Business Print Studio",
    "summary": "Create printable Opening Hours schedules and quick shop door notices like Back Soon or Closed Today.",
    "keywords": [
      "opening hours sign maker",
      "shop notice poster",
      "back in 15 minutes sign",
      "business hours printable",
      "business print studio"
    ],
    "steps": [
      "Switch between Opening Hours or Quick Notice Sign.",
      "Customize your shop name, daily hours or notice preset, and contact line.",
      "Download a print-ready PNG or print directly."
    ],
    "faq": [
      { q: "Can I mark specific days as Closed?", a: "Yes. Check the Closed box next to any day and it will display in bold red on the sign." },
      { q: "What is the main limit to watch in Opening Hours & Shop Notice Sign Maker?", a: "Add holiday notices ahead of peak closures." },
      { q: "How do you troubleshoot Opening Hours & Shop Notice Sign Maker errors?", a: "Match font sizes to storefront distance." },
      { q: "Any quick tip before finishing Opening Hours & Shop Notice Sign Maker?", a: "Export print-ready PDF for laminated signs." },
    ],
    "lastVerified": "Dec 2026"
  }
,
  {
    "slug": "receipt-voucher-maker",
    "name": "Cash Sale Receipt & Payment Voucher Maker",
    "shortName": "Receipt & Voucher",
    "category": "Business Print Studio",
    "summary": "Create printable cash sale receipts, M-Pesa payment receipts, and payment vouchers with VAT, stamps, undo/redo, and auto-save.",
    "keywords": [
      "receipt maker",
      "cash sale receipt",
      "payment voucher template",
      "mpesa receipt generator",
      "business print studio"
    ],
    "steps": [
      "Select Cash Sale Receipt, M-Pesa / Digital Receipt, or Payment Voucher.",
      "Add line items, quantities, prices, optional VAT, and your business or customer details.",
      "Download a crisp PNG or print/save as PDF directly from your browser."
    ],
    "faq": [
      { q: "Does it save my receipt draft if I refresh the page?", a: "Yes. Your latest edits are automatically saved in local browser storage and also support Undo and Redo." },
      { q: "What is the main limit to watch in Cash Sale Receipt & Payment Voucher Maker?", a: "Include serial numbers and payment method notes." },
      { q: "How do you troubleshoot Cash Sale Receipt & Payment Voucher Maker errors?", a: "Keep totals and tax lines clearly separated." },
      { q: "Any quick tip before finishing Cash Sale Receipt & Payment Voucher Maker?", a: "Save a copy for end-of-day reconciliation." },
    ],
    "lastVerified": "Dec 2026"
  }
,
  {
    "slug": "invoice-quote-maker",
    "name": "Invoice & Quote Maker (US Letter & A4)",
    "shortName": "Invoice & Quote",
    "category": "Business Print Studio",
    "summary": "Create printable invoices and quotes in USD, EUR, GBP, or KES on US Letter or A4 with tax, undo/redo, and auto-save.",
    "keywords": [
      "invoice generator",
      "free quote maker",
      "us letter invoice template",
      "a4 invoice pdf",
      "business print studio"
    ],
    "steps": [
      "Switch between Invoice and Quote modes and select US Letter or A4.",
      "Fill in your business info, client details, line items, currency, and tax rate.",
      "Download a crisp PNG or print/save as PDF directly in your browser."
    ],
    "faq": [
      { q: "Does this support both US Letter and A4 paper sizes?", a: "Yes. You can switch between US Letter (8.5×11 in) and A4 (210×297 mm) anytime before exporting." },
      { q: "What is the main limit to watch in Invoice & Quote Maker (US Letter & A4)?", a: "State payment terms, due dates, and tax clearly." },
      { q: "How do you troubleshoot Invoice & Quote Maker (US Letter & A4) errors?", a: "Double-check unit prices before sending PDFs." },
      { q: "Any quick tip before finishing Invoice & Quote Maker (US Letter & A4)?", a: "Export a final copy once client approval lands." },
    ],
    "lastVerified": "Dec 2026"
  }
];
