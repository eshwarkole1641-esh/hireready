import { MAX_PAYLOAD_BYTES, sanitizeText } from '../schemas/careerSchemas';

export interface ValidatedPdf {
  buffer: Buffer;
  extractedText: string;
  sizeBytes: number;
}

/**
 * Validates an uploaded PDF file's MIME type, file extension, size limit, and `%PDF-` magic header.
 * Extracts ASCII/UTF-8 readable strings when available as supplementary context.
 * @param file Multer memory-stored file object.
 * @throws Error with a descriptive validation message when checks fail.
 */
export function validateAndExtractPdf(file: Express.Multer.File): ValidatedPdf {
  if (!file || !Buffer.isBuffer(file.buffer) || file.size < 10) {
    throw new Error('Missing or empty PDF file buffer.');
  }
  if (file.size > MAX_PAYLOAD_BYTES) {
    throw new Error(`Uploaded PDF exceeds the ${MAX_PAYLOAD_BYTES / 1024}KB security limit.`);
  }
  const hasPdfMime = file.mimetype === 'application/pdf';
  const hasPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
  if (!hasPdfMime || !hasPdfExt) {
    throw new Error('Only valid PDF files (application/pdf) are accepted.');
  }
  const magicHeader = file.buffer.subarray(0, 5).toString('ascii');
  if (magicHeader !== '%PDF-') {
    throw new Error('Invalid PDF signature. File header does not match %PDF-.');
  }

  // Extract printable text tokens between parentheses or UTF-8 text blocks as fallback hint
  const rawAscii = file.buffer.toString('latin1');
  const literalMatches = Array.from(rawAscii.matchAll(/\(([^()\\]{2,200})\)/g)).map((m) => m[1]);
  const extractedText = sanitizeText(literalMatches.join(' ').slice(0, 12000));

  return {
    buffer: file.buffer,
    extractedText,
    sizeBytes: file.size,
  };
}
