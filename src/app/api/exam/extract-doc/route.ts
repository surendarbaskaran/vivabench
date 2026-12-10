import { NextRequest, NextResponse } from 'next/server';
import { extractText } from 'unpdf';

const MAX_CHARS = 12000;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please upload a PDF, TXT, or Markdown file.' },
        { status: 400 }
      );
    }

    const fileName = file.name || 'document';
    const lower = fileName.toLowerCase();
    let extracted = '';

    if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
      const arrayBuffer = await file.arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      const { text } = await extractText(uint8, { mergePages: true });
      extracted = Array.isArray(text) ? text.join('\n') : String(text || '');
    } else if (
      lower.endsWith('.txt') ||
      lower.endsWith('.md') ||
      file.type.startsWith('text/')
    ) {
      extracted = await file.text();
    } else {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload a .pdf, .txt, or .md file.' },
        { status: 400 }
      );
    }

    const cleaned = extracted.replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      return NextResponse.json(
        { error: 'No readable text found in the uploaded file.' },
        { status: 422 }
      );
    }

    const truncated = cleaned.length > MAX_CHARS;
    return NextResponse.json({
      fileName,
      charCount: Math.min(cleaned.length, MAX_CHARS),
      truncated,
      text: cleaned.slice(0, MAX_CHARS),
    });
  } catch (err) {
    console.error('Error in /api/exam/extract-doc:', err);
    return NextResponse.json(
      { error: 'Failed to parse document. Try pasting the text directly.' },
      { status: 500 }
    );
  }
}
