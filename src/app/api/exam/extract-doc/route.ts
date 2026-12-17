import { NextRequest, NextResponse } from 'next/server';
import { extractText } from 'unpdf';
import mammoth from 'mammoth';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/security/guard';

export const maxDuration = 60;

const MAX_CHARS = 12000;
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB
const INLINE_OCR_LIMIT_BYTES = 12 * 1024 * 1024; // Use Gemini Files API above 12 MB raw
const TEMP_BUCKET = 'vocabench-temp-docs';
const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

async function uploadToGeminiFilesApi(
  apiKey: string,
  rawBuffer: Buffer,
  mimeType: string,
  displayName: string
): Promise<{ fileUri?: string; error?: string }> {
  const uploadUrl = `https://generativelanguage.googleapis.com/upload/v1beta/files?uploadType=media`;
  const res = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': mimeType,
      'X-Goog-Upload-File-Name': displayName,
    },
    body: new Uint8Array(rawBuffer),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error('Gemini File upload failed:', res.status, errText.slice(0, 240));
    return { error: `Document OCR upload failed (${res.status}). Please retry.` };
  }

  const data = (await res.json()) as { file?: { uri?: string } };
  if (!data.file?.uri) {
    return { error: 'Document OCR upload returned no reference.' };
  }
  return { fileUri: data.file.uri };
}

async function extractWithGeminiOCR(
  rawBuffer: Buffer,
  mimeType: string,
  fileName: string
): Promise<{ text: string | null; error?: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      text: null,
      error:
        'This file appears to be scanned/image-based (no embedded text). OCR service is currently unavailable.',
    };
  }

  if (!rawBuffer || rawBuffer.length < 16) {
    return {
      text: null,
      error: 'Uploaded file appears to be empty (0 bytes).',
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    DEFAULT_MODEL
  )}:generateContent`;

  try {
    let mediaPart: Record<string, unknown>;
    if (rawBuffer.length > INLINE_OCR_LIMIT_BYTES) {
      const uploaded = await uploadToGeminiFilesApi(apiKey, rawBuffer, mimeType, fileName);
      if (!uploaded.fileUri) {
        return { text: null, error: uploaded.error || 'Document OCR upload failed.' };
      }
      mediaPart = {
        fileData: {
          mimeType,
          fileUri: uploaded.fileUri,
        },
      };
    } else {
      mediaPart = {
        inlineData: {
          mimeType,
          data: rawBuffer.toString('base64'),
        },
      };
    }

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
              mediaPart,
              {
                text: 'Perform accurate OCR and extract all readable text from this document (preserving headings, abstract, methodology, metrics, experience, and key claims). Output plain text only, without markdown code fences or extra commentary.',
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error('Gemini OCR failed:', res.status, errBody.slice(0, 240));
      return {
        text: null,
        error: `Document OCR failed (${res.status}). Please retry or upload a text-based PDF/Word file.`,
      };
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };
    const textPart = data.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text || '')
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
  const rateErr = checkRateLimit(req, 'doc-extract', 25, 15 * 60 * 1000);
  if (rateErr) return rateErr;

  let cleanupStoragePath: string | null = null;
  const admin = createAdminSupabaseClient();

  try {
    let rawBuffer: Buffer;
    let fileName = 'document';
    let fileType = '';

    const contentType = req.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const body = (await req.json()) as {
        storagePath?: string;
        fileName?: string;
        fileType?: string;
      };

      if (
        !body.storagePath ||
        !/^tmp\/[a-zA-Z0-9._-]+$/.test(body.storagePath) ||
        body.storagePath.includes('..')
      ) {
        return NextResponse.json(
          { error: 'Invalid storagePath for large file extraction.' },
          { status: 400 }
        );
      }

      if (!admin) {
        return NextResponse.json(
          { error: 'Cloud storage is not configured on the server.' },
          { status: 503 }
        );
      }

      cleanupStoragePath = body.storagePath;
      fileName = body.fileName || 'document';
      fileType = body.fileType || '';

      const { data: blob, error: dlErr } = await admin.storage
        .from(TEMP_BUCKET)
        .download(body.storagePath);

      if (dlErr || !blob) {
        return NextResponse.json(
          { error: 'Could not retrieve uploaded file for parsing. Please retry.' },
          { status: 404 }
        );
      }

      const arrayBuffer = await blob.arrayBuffer();
      rawBuffer = Buffer.from(new Uint8Array(arrayBuffer));
    } else {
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

      fileName = file.name || 'document';
      fileType = file.type || '';
      const arrayBuffer = await file.arrayBuffer();
      rawBuffer = Buffer.from(new Uint8Array(arrayBuffer));
    }

    if (rawBuffer.length === 0) {
      return NextResponse.json(
        { error: 'The selected file is empty (0 bytes).' },
        { status: 400 }
      );
    }

    if (rawBuffer.length > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            'File exceeds the 20 MB upload limit. Please compress your file or paste the key sections below.',
        },
        { status: 413 }
      );
    }

    const lower = fileName.toLowerCase();
    let extracted = '';
    let extractionMethod: 'text' | 'docx' | 'unpdf' | 'gemini-ocr' = 'text';

    const isPdf = lower.endsWith('.pdf') || fileType === 'application/pdf';
    const isDocx =
      lower.endsWith('.docx') ||
      fileType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const isLegacyDoc = lower.endsWith('.doc') && !isDocx;
    const isImage =
      lower.endsWith('.png') ||
      lower.endsWith('.jpg') ||
      lower.endsWith('.jpeg') ||
      lower.endsWith('.webp') ||
      fileType.startsWith('image/');
    const isText =
      lower.endsWith('.txt') ||
      lower.endsWith('.md') ||
      fileType.startsWith('text/');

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
      extracted = rawBuffer.toString('utf8');
      extractionMethod = 'text';
    } else if (isDocx) {
      const result = await mammoth.extractRawText({ buffer: rawBuffer });
      extracted = result.value || '';
      extractionMethod = 'docx';
    } else if (isPdf) {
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
        const ocr = await extractWithGeminiOCR(rawBuffer, 'application/pdf', fileName);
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
      const mime =
        fileType && fileType.startsWith('image/')
          ? fileType
          : lower.endsWith('.png')
          ? 'image/png'
          : lower.endsWith('.webp')
          ? 'image/webp'
          : 'image/jpeg';
      const ocr = await extractWithGeminiOCR(rawBuffer, mime, fileName);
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
  } finally {
    if (cleanupStoragePath && admin) {
      void admin.storage.from(TEMP_BUCKET).remove([cleanupStoragePath]);
    }
  }
}
