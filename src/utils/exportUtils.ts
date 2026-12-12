import { jsPDF } from 'jspdf';
import { ToneOption } from '../types';
import { computeTextMetrics, deriveTitleFromText } from './textUtils';

export function exportAsMarkdown(text: string, tone: ToneOption, score: number | null): void {
  const title = deriveTitleFromText(text);
  const metrics = computeTextMetrics(text);
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const mdContent = [
    `# ${title}`,
    '',
    `> **Tone:** ${tone} · **Words:** ${metrics.words} · **Reading Time:** ${metrics.readingTimeLabel}${
      score !== null ? ` · **Writing Score:** ${score}/100` : ''
    } · **Exported:** ${dateStr}`,
    '',
    '---',
    '',
    text,
    '',
  ].join('\n');

  const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `claritywrite-draft-${Date.now()}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAsPdf(text: string, tone: ToneOption, score: number | null): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 52;
  const maxLineWidth = pageWidth - marginX * 2;
  const metrics = computeTextMetrics(text);
  const dateStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  let cursorY = 56;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(24, 24, 27);
  doc.text('ClarityWrite Draft', marginX, cursorY);

  cursorY += 20;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(113, 113, 122);
  const metaLine = `${dateStr}  ·  Tone: ${tone}  ·  ${metrics.words} words  ·  ${metrics.readingTimeLabel}${
    score !== null ? `  ·  Score: ${score}/100` : ''
  }`;
  doc.text(metaLine, marginX, cursorY);

  cursorY += 14;
  doc.setDrawColor(228, 228, 231);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 26;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(39, 39, 42);

  const paragraphs = text.split('\n');
  const lineHeight = 18;

  for (const para of paragraphs) {
    if (para.trim() === '') {
      cursorY += 10;
      if (cursorY > pageHeight - 56) {
        doc.addPage();
        cursorY = 56;
      }
      continue;
    }

    const wrappedLines = doc.splitTextToSize(para, maxLineWidth) as string[];
    for (const line of wrappedLines) {
      if (cursorY > pageHeight - 56) {
        doc.addPage();
        cursorY = 56;
      }
      doc.text(line, marginX, cursorY);
      cursorY += lineHeight;
    }
    cursorY += 4;
  }

  doc.save(`claritywrite-draft-${Date.now()}.pdf`);
}
