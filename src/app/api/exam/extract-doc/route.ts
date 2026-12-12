import { NextRequest, NextResponse } from 'next/server';
import { extractText } from 'unpdf';
import mammoth from 'mammoth';

export const maxDuration = 60;

const MAX_CHARS = 12000;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (safe under Vercel 4.5 MB payload limit)
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

async function extractWithGeminiOCR(
  base64Data: string,
  mimeType: string
): Promise<{ text: string | null; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      text: null,
      error:
        'This file appears to be scanned/image-based (no embedded text). Add GEMINI_API_KEY in Vercel Environment Variables to enable automatic Gemini OCR.',
    };
  }

  if (!base64Data || base64Data.length < 16) {
    return {
      text: null,
      error: 'Uploaded file appears to be empty (0 bytes).',
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    DEFAULT_MODEL
  )}:generateContent`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
              {
                text: 'Perform accurate OCR and extract all readable text from this document (preserving headings, abstract, methodology, metrics, experience, and key claims). Output plain text only, without markdown code fences or extra commentary.',
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return {
        text: null,
        error: `Gemini OCR failed (${res.status}). ${errBody.slice(0, 180)}`,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const textPart = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('\n')
      .trim();
    return textPart
      ? { text: textPart }
      : { text: null, error: 'Gemini OCR returned empty text.' };
  } catch (err) {
    console.error('Gemini OCR error:', err);
    return { text: null, error: 'Gemini OCR network request failed.' };
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        {
          error:
            'Please upload a PDF (.pdf), Word (.docx), Text (.txt/.md), or Image (.png/.jpg/.webp) file.',
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: 'The selected file is empty (0 bytes).' },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            'File exceeds the 4 MB upload limit. Please compress your file or paste the key sections below.',
        },
        { status: 413 }
      );
    }

    const fileName = file.name || 'document';
    const lower = fileName.toLowerCase();
    let extracted = '';
    let extractionMethod: 'text' | 'docx' | 'unpdf' | 'gemini-ocr' = 'text';

    const isPdf = lower.endsWith('.pdf') || file.type === 'application/pdf';
    const isDocx =
      lower.endsWith('.docx') ||
      file.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const isLegacyDoc = lower.endsWith('.doc') && !isDocx;
    const isImage =
      lower.endsWith('.png') ||
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.webp') ||
      file.type.startsWith('image/');
    const isText =
      lower.endsWith('.txt') ||
      lower.endsWith('.md') ||
      file.type.startsWith('text/');

    if (isLegacyDoc) {
      return NextResponse.json(
        {
          error:
            'Legacy .doc format is not supported directly. Please save as .docx or .pdf and upload again.',
        },
        { status: 400 }
      );
    }

    if (!isPdf && !isDocx && !isImage && !isText) {
      return NextResponse.json(
        {
          error:
            'Unsupported file type. Upload a .pdf, .docx (Word), .txt, .md, or image (.png/.jpg/.webp).',
        },
        { status: 400 }
      );
    }

    if (isText) {
      extracted = await file.text();
      extractionMethod = 'text';
    } else if (isDocx) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(new Uint8Array(arrayBuffer));
      const result = await mammoth.extractRawText({ buffer });
      extracted = result.value || '';
      extractionMethod = 'docx';
    } else if (isPdf) {
      const arrayBuffer = await file.arrayBuffer();
      const rawBuffer = Buffer.from(new Uint8Array(arrayBuffer));
      const base64Pdf = rawBuffer.toString('base64');

      try {
        const unpdfCopy = new Uint8Array(rawBuffer.length);
        unpdfCopy.set(rawBuffer);
        const { text } = await extractText(unpdfCopy, { mergePages: true });
        extracted = Array.isArray(text) ? text.join('\n') : String(text || '');
        extractionMethod = 'unpdf';
      } catch {
        extracted = '';
      }

      const cleanedFast = extracted.replace(/\s+/g, ' ').trim();
      if (cleanedFast.length < 40) {
        const ocr = await extractWithGeminiOCR(base64Pdf, 'application/pdf');
        if (ocr.text) {
          extracted = ocr.text;
          extractionMethod = 'gemini-ocr';
        } else {
          return NextResponse.json(
            {
              error:
                ocr.error ||
                'No readable text found in this PDF. Try pasting the text directly.',
            },
            { status: 422 }
          );
        }
      }
    } else if (isImage) {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(new Uint8Array(arrayBuffer)).toString('base64');
      const mime =
        file.type && file.type.startsWith('image/')
          ? file.type
          : lower.endsWith('.png')
          ? 'image/png'
          : lower.endsWith('.webp')
          ? 'image/webp'
          : 'image/jpeg';
      const ocr = await extractWithGeminiOCR(base64, mime);
      if (!ocr.text) {
        return NextResponse.json(
          { error: ocr.error || 'Could not read text from image.' },
          { status: 422 }
        );
      }
      extracted = ocr.text;
      extractionMethod = 'gemini-ocr';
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
      method: extractionMethod,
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
