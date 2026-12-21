import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

function cleanAscii(input: any): string {
  return String(input ?? '')
    .replace(/৳/g, 'BDT ')
    .replace(/[→➔]/g, '->')
    .replace(/[–—]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•|·/g, '|')
    .replace(/[^\x20-\x7E\n]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = cleanAscii(text).split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

export interface PdfSection {
  heading: string;
  lines: string[];
}

export async function buildBrandedPdf(opts: {
  docType: string;
  title: string;
  subtitle?: string;
  metaRows?: [string, string][];
  sections: PdfSection[];
  agencyName?: string;
  agencyContact?: string;
}): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const navy = rgb(0.06, 0.12, 0.23);
  const blue = rgb(0.04, 0.37, 0.84);
  const orange = rgb(0.94, 0.31, 0.06);
  const muted = rgb(0.36, 0.39, 0.47);
  const hairline = rgb(0.88, 0.86, 0.82);

  let page = pdf.addPage([595.28, 841.89]); // A4
  let y = 785;

  const ensureSpace = (needed = 40) => {
    if (y < 65 + needed) {
      page = pdf.addPage([595.28, 841.89]);
      y = 785;
    }
  };

  // Brand Header Band
  page.drawRectangle({ x: 0, y: 760, width: 595.28, height: 82, color: navy });
  page.drawText(cleanAscii(opts.agencyName || 'BHABAGHURE HOLIDAYS AVIATION'), {
    x: 42,
    y: 806,
    size: 15,
    font: fontBold,
    color: rgb(1, 1, 1),
  });
  page.drawText(
    cleanAscii(
      opts.agencyContact ||
        'Civil Aviation Licence: 0017318 | +880 1743 939300 | bhabaghureinfo@gmail.com'
    ),
    { x: 42, y: 786, size: 9, font: fontRegular, color: rgb(0.75, 0.82, 0.94) }
  );
  page.drawText(cleanAscii(opts.docType).toUpperCase(), {
    x: 430,
    y: 804,
    size: 10,
    font: fontBold,
    color: orange,
  });

  y = 726;
  for (const tLine of wrapLine(opts.title, 58)) {
    page.drawText(tLine, { x: 42, y, size: 17, font: fontBold, color: navy });
    y -= 22;
  }
  if (opts.subtitle) {
    for (const sLine of wrapLine(opts.subtitle, 82)) {
      page.drawText(sLine, { x: 42, y, size: 10.5, font: fontRegular, color: muted });
      y -= 15;
    }
  }
  y -= 8;

  if (opts.metaRows && opts.metaRows.length > 0) {
    ensureSpace(opts.metaRows.length * 18 + 20);
    page.drawLine({ start: { x: 42, y }, end: { x: 553, y }, thickness: 1, color: hairline });
    y -= 16;
    for (const [label, val] of opts.metaRows) {
      page.drawText(`${cleanAscii(label)}:`, { x: 42, y, size: 10, font: fontBold, color: muted });
      page.drawText(cleanAscii(val), { x: 180, y, size: 10.5, font: fontBold, color: navy });
      y -= 16;
    }
    page.drawLine({ start: { x: 42, y: y + 4 }, end: { x: 553, y: y + 4 }, thickness: 1, color: hairline });
    y -= 14;
  }

  for (const sec of opts.sections) {
    ensureSpace(44);
    page.drawText(cleanAscii(sec.heading).toUpperCase(), {
      x: 42,
      y,
      size: 11,
      font: fontBold,
      color: blue,
    });
    y -= 16;
    for (const raw of sec.lines) {
      for (const wrapped of wrapLine(raw, 85)) {
        ensureSpace(18);
        page.drawText(wrapped, { x: 48, y, size: 10, font: fontRegular, color: navy });
        y -= 14;
      }
      y -= 2;
    }
    y -= 10;
  }

  // Footer on every page
  const pages = pdf.getPages();
  pages.forEach((p, idx) => {
    p.drawLine({ start: { x: 42, y: 44 }, end: { x: 553, y: 44 }, thickness: 0.75, color: hairline });
    p.drawText(
      `Bhabaghure Holidays Aviation | Agargaon, Dhaka 1207 | Page ${idx + 1} of ${pages.length}`,
      { x: 42, y: 28, size: 8.5, font: fontRegular, color: muted }
    );
  });

  return pdf.save();
}
