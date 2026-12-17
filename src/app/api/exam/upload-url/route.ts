import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/security/guard';

export const maxDuration = 30;

const BUCKET = 'vocabench-temp-docs';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB

export async function POST(req: NextRequest) {
  try {
    const rateErr = checkRateLimit(req, 'doc-upload-url', 25, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as {
      fileName?: string;
      fileType?: string;
      fileSize?: number;
    };

    const fileName = String(body.fileName || 'document').trim();
    const fileSize = Number(body.fileSize || 0);
    const allowedExtRe = /\.(pdf|docx|txt|md|png|jpg|jpeg|webp)$/i;

    if (!allowedExtRe.test(fileName)) {
      return NextResponse.json(
        {
          error:
            'Unsupported file extension. Only .pdf, .docx, .txt, .md, .png, .jpg, and .webp files are allowed.',
        },
        { status: 400 }
      );
    }

    if (!fileSize || fileSize <= 0) {
      return NextResponse.json(
        { error: 'The selected file is empty (0 bytes).' },
        { status: 400 }
      );
    }

    if (fileSize > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            'File exceeds the 20 MB upload limit. Please upload a smaller file or paste the key sections below.',
        },
        { status: 413 }
      );
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        {
          error:
            'Large file uploads (> 4 MB) require Supabase Storage to be configured on the server.',
        },
        { status: 503 }
      );
    }

    // Ensure private temporary bucket exists (idempotent)
    const { data: buckets } = await admin.storage.listBuckets();
    const exists = (buckets || []).some((b) => b.name === BUCKET);
    if (!exists) {
      const { error: createErr } = await admin.storage.createBucket(BUCKET, {
        public: false,
        fileSizeLimit: MAX_UPLOAD_BYTES,
      });
      if (createErr && !createErr.message.toLowerCase().includes('already exists')) {
        console.error('Failed to create temp upload bucket:', createErr.message);
        return NextResponse.json(
          { error: 'Could not initialize cloud storage for large file upload.' },
          { status: 500 }
        );
      }
    }

    const safeExt = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60);
    const storagePath = `tmp/${Date.now()}_${crypto.randomBytes(6).toString('hex')}_${safeExt}`;

    const { data, error } = await admin.storage
      .from(BUCKET)
      .createSignedUploadUrl(storagePath);

    if (error || !data?.signedUrl) {
      console.error('createSignedUploadUrl error:', error?.message);
      return NextResponse.json(
        { error: 'Failed to prepare large file upload.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      signedUrl: data.signedUrl,
      token: data.token,
      storagePath,
      bucket: BUCKET,
    });
  } catch (err) {
    console.error('Error in /api/exam/upload-url:', err);
    return NextResponse.json(
      { error: 'Failed to prepare upload.' },
      { status: 500 }
    );
  }
}
