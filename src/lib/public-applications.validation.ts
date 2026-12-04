import { z } from "zod";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export const resumePayloadSchema = z.object({
  fileName: z.string().min(1).max(255).regex(/\.(pdf|doc|docx)$/i),
  base64: z.string().min(1).max(7_000_000).regex(/^[A-Za-z0-9+/]+={0,2}$/),
});

const nullableText = (max: number, min = 0) => z.string().trim().min(min).max(max).nullable();
const nullableUrl = z.string().trim().url().max(255).nullable();

export const jobApplicationSubmissionSchema = z.object({
  jobId: z.string().uuid().nullable(),
  position: nullableText(120),
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: nullableText(30),
  location: nullableText(120),
  experience: nullableText(120),
  education: nullableText(200),
  skills: nullableText(500),
  linkedinUrl: nullableUrl,
  githubUrl: nullableUrl,
  portfolioUrl: nullableUrl,
  coverLetter: nullableText(3000),
  resume: resumePayloadSchema.nullable(),
});

export const internshipApplicationSubmissionSchema = z.object({
  programId: z.string().uuid().nullable(),
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(30),
  college: z.string().trim().min(2).max(160),
  course: z.string().trim().min(2).max(160),
  graduationYear: z.string().regex(/^(19|20)\d{2}$/),
  skills: z.string().trim().min(2).max(500),
  interestedDomain: z.string().trim().min(2).max(120),
  linkedinUrl: nullableUrl,
  githubUrl: nullableUrl,
  portfolioUrl: nullableUrl,
  motivation: z.string().trim().min(20).max(2000),
  resume: resumePayloadSchema,
});

export type ResumePayload = z.infer<typeof resumePayloadSchema>;

export function decodeResumePayload(payload: ResumePayload) {
  const extension = payload.fileName.split(".").pop()?.toLowerCase();
  if (extension !== "pdf" && extension !== "doc" && extension !== "docx") return null;

  let binary: string;
  try {
    binary = atob(payload.base64);
  } catch {
    return null;
  }

  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  if (bytes.length > MAX_RESUME_BYTES) return null;

  const isPdf =
    extension === "pdf" &&
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d;
  const isDoc =
    extension === "doc" &&
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1;
  const isDocx =
    extension === "docx" &&
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04;

  if (!isPdf && !isDoc && !isDocx) return null;

  const contentType =
    extension === "pdf"
      ? "application/pdf"
      : extension === "doc"
        ? "application/msword"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  return { bytes, extension, contentType };
}