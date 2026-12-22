export const tools = [
  {
    slug: "form-photo-resizer",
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
      {
        q: "Which preset should I pick for portals and signatures?",
        a: "Use Under 50 KB for tight signature slots, Under 100 KB for standard registration forms, and Under 200 KB when you need sharper facial detail.",
      },
      {
        q: "Why does lowering KB sometimes blur text or edges?",
        a: "Aggressive JPEG compression and downscaling trade edge sharpness for smaller files. Crop out excess margins first so you can keep higher clarity.",
      },
      {
        q: "Are my photos or IDs uploaded to a server?",
        a: "No. Resizing and compression run locally in your browser.",
      },
      {
        q: "What if a portal rejects the file despite matching the KB limit?",
        a: "Check exact pixel bounds, format (JPG vs. PNG), and background rules—some portals enforce both file size and aspect ratio.",
      },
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
      "Paste or type raw JSON into the input box.",
      "Click Format (2-space or 4-space) or Minify to transform and validate it immediately.",
      "Copy the clean output with one click—no data leaves your browser."
],
    faq: [
      {
        q: "Is my JSON data sent to an external API?",
        a: "No. Parsing, formatting, and validation run completely client-side in your browser.",
      },
      {
        q: "What happens if my JSON has a syntax error?",
        a: "This tool highlights that the input is invalid JSON so you can fix missing commas, quotes, or brackets before copying.",
      }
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
      "Paste or type your draft, essay, caption, or article into the text box.",
      "Check live word, character, sentence, paragraph, reading/speaking time, and length benchmark bars.",
      "Clean extra spaces, switch letter casing, or copy your text—everything stays in your browser."
],
    faq: [
      {
        q: "Is the text I paste uploaded or saved on a server?",
        a: "No. Every count, benchmark check, case conversion, and word-frequency calculation runs locally in your browser.",
      },
      {
        q: "How are reading and speaking times calculated?",
        a: "Reading time is estimated at ~200 words per minute and speaking time at ~130 words per minute, with a 1-minute minimum whenever text is present.",
      },
      {
        q: "Why do character counts differ with and without spaces?",
        a: "Some forms, captions, and SEO fields count spaces toward the limit while others only count non-whitespace characters—both are shown clearly.",
      }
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
      "Choose Base64 (UTF-8) or URL Component, then select Encode or Decode.",
      "Paste your text or string (or click Load Sample to test right away) and inspect character and byte counts.",
      "Swap direction, copy the result, or download a .txt file—everything runs locally in your browser."
],
    faq: [
      {
        q: "Does Base64 handle non-English or emoji characters safely?",
        a: "Yes. It converts strings through UTF-8 bytes so accented letters, symbols, and emojis encode and decode cleanly without throwing Latin-1 errors.",
      },
      {
        q: "What is the difference between URL Component encoding and full URLs?",
        a: "URL Component encoding escapes special characters like &, =, ?, /, and spaces so individual query parameter values or path segments are safe inside a URL.",
      },
      {
        q: "Are my tokens, URLs, or payloads sent to a backend?",
        a: "No. All encoding and decoding happen locally inside your browser.",
      }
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
      "Select a calculation mode: X% of Y, X is what % of Y, or % Change from A to B.",
      "Enter your numbers or tap a quick percentage preset, and toggle 2 or 4 decimal places as needed.",
      "View the primary answer plus add/subtract or difference breakdowns, and copy with one click."
],
    faq: [
      {
        q: "How does percentage change get calculated?",
        a: "It takes the difference between the ending and starting values (B − A), divides by the absolute starting value (|A|), and multiplies by 100.",
      },
      {
        q: "Can I use it for discounts or adding tax/tips?",
        a: "Yes. In the X% of Y mode, it automatically shows both the subtracted total (for discounts) and added total (for tax, markup, or tips).",
      }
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
      "Pick a quick preset or adjust length (6–64) and character groups (uppercase, lowercase, numbers, symbols).",
      "Toggle look-alike character exclusion or batch size (1, 5, or 10) as needed.",
      "Copy any password with one click, copy the full batch, or download a .txt file."
],
    faq: [
      {
        q: "Are generated passwords saved or sent to a server?",
        a: "No. Passwords are created locally in your browser using cryptographic randomness and are never transmitted or stored.",
      },
      {
        q: "What does avoiding look-alike characters do?",
        a: "It removes characters like 0, O, 1, l, and I that are easy to misread when typing a password or Wi-Fi key manually.",
      }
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
      "Pick a measurement category (Length, Weight, Temperature, Volume, Area, or Data Storage).",
      "Enter a number, choose your From and To units, or tap a quick real-world preset.",
      "Copy the primary answer or any row from the full multi-unit comparison table."
],
    faq: [
      {
        q: "Are cooking volume units based on US standard measurements?",
        a: "Yes. Cups, tablespoons, teaspoons, fluid ounces, pints, and gallons use standard US customary volume definitions alongside metric milliliters and liters.",
      },
      {
        q: "Does this converter work offline or without sending data?",
        a: "Yes. Every conversion runs locally inside your browser with zero server calls.",
      }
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
      {
        "q": "Are my PDF files uploaded to a server?",
        "a": "No. All rendering and compression run locally in your browser using pdfjs-dist and pdf-lib."
      },
      {
        "q": "Which PDFs compress best?",
        "a": "Scanned documents, photo-heavy PDFs, and large application bundles see the biggest size reduction."
      }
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
      {
        "q": "Are my PDF files uploaded when merging?",
        "a": "No. All pages are combined locally in your browser using pdf-lib."
      }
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
      {
        "q": "Can I extract non-consecutive pages from a PDF?",
        "a": "Yes. Enter comma-separated pages and ranges like 1-2, 4, 7-9."
      }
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
      {
        "q": "Does PDF to JPG upload my document to a server?",
        "a": "No. Pages are rendered onto an HTML canvas and encoded as JPEG directly in your browser."
      }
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
      {
        "q": "Are my images uploaded to a server when converting to PDF?",
        "a": "No. Images are embedded into the PDF directly in your browser using pdf-lib."
      }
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
      {
        "q": "Can I rotate only a single page or range in a multi-page PDF?",
        "a": "Yes. Choose Specific Pages and enter page numbers or ranges such as 1, 3-5."
      }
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
      {
        "q": "Can I remove multiple separate pages or ranges at once?",
        "a": "Yes. Enter comma-separated page numbers and ranges like 2, 4-6."
      }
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
      {
        "q": "Can I start numbering from a number other than 1?",
        "a": "Yes. Set Start number at to any positive number before generating the PDF."
      }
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
      {
        "q": "Does watermarks processing happen on a server?",
        "a": "No. Watermarks are drawn directly onto the PDF pages in your browser with pdf-lib."
      }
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
      {
        "q": "Can I reverse all pages of a PDF in one click?",
        "a": "Yes. Use Reverse Order above the page thumbnails to flip the full sequence."
      }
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
      {
        "q": "Does Extract PDF Text work on scanned image-only PDFs?",
        "a": "It extracts selectable embedded PDF text locally in your browser without server uploads."
      }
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
      {
        "q": "Does Crop PDF Margins apply to every page in the PDF?",
        "a": "Yes. The crop box is updated across all pages locally in your browser using pdf-lib."
      }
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
      {
        "q": "Can I clear existing metadata fields like Author or Producer?",
        "a": "Yes. Clear any field or click Clear all fields, then save to download a clean PDF."
      }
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
      {
        "q": "Are my payment details uploaded to a server?",
        "a": "No. Everything renders locally in your browser using HTML5 Canvas."
      }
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
      {
        "q": "Can I print multiple price tags on one A4 page?",
        "a": "Yes. Select A4 Print Sheet (6 Tags) and add up to 6 items to print and cut on a single page."
      }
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
      {
        "q": "Does this QR code require an external API or account?",
        "a": "No. The QR matrix and printable counter card are generated locally inside your browser."
      }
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
      {
        "q": "Can I mark specific days as Closed?",
        "a": "Yes. Check the Closed box next to any day and it will display in bold red on the sign."
      }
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
      {
        "q": "Does it save my receipt draft if I refresh the page?",
        "a": "Yes. Your latest edits are automatically saved in local browser storage and also support Undo and Redo."
      }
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
      {
        "q": "Does this support both US Letter and A4 paper sizes?",
        "a": "Yes. You can switch between US Letter (8.5×11 in) and A4 (210×297 mm) anytime before exporting."
      }
    ],
    "lastVerified": "Dec 2026"
  }
];
