import { strict as assert } from "node:assert";
import { describe, it } from "node:test";
import {
  decodeResumePayload,
  internshipApplicationSubmissionSchema,
  jobApplicationSubmissionSchema,
  resumePayloadSchema,
} from "./public-applications.validation";

describe("public application validation", () => {
  it("accepts a PDF resume with a matching file signature", () => {
    const payload = {
      fileName: "resume.pdf",
      base64: Buffer.from("%PDF-1.7\n").toString("base64"),
    };

    assert.equal(resumePayloadSchema.safeParse(payload).success, true);
    assert.equal(decodeResumePayload(payload)?.contentType, "application/pdf");
  });

  it("rejects a file whose extension and contents do not match", () => {
    const payload = {
      fileName: "resume.pdf",
      base64: Buffer.from("not a PDF").toString("base64"),
    };

    assert.equal(decodeResumePayload(payload), null);
  });

  it("rejects resumes larger than the existing 5 MB application limit", () => {
    const payload = {
      fileName: "resume.pdf",
      base64: Buffer.concat([
        Buffer.from("%PDF-1.7\n"),
        Buffer.alloc(5 * 1024 * 1024),
      ]).toString("base64"),
    };

    assert.equal(decodeResumePayload(payload), null);
  });

  it("rejects invalid applicant emails on the server", () => {
    const validJob = {
      jobId: null,
      position: "Engineer",
      fullName: "Applicant Name",
      email: "not-an-email",
      phone: null,
      location: null,
      experience: null,
      education: null,
      skills: null,
      linkedinUrl: null,
      githubUrl: null,
      portfolioUrl: null,
      coverLetter: null,
      resume: null,
    };

    assert.equal(jobApplicationSubmissionSchema.safeParse(validJob).success, false);
  });

  it("requires a resume for an internship submission", () => {
    const validInternship = {
      programId: null,
      fullName: "Applicant Name",
      email: "student@example.com",
      phone: "+91 9876543210",
      college: "Nagpur University",
      course: "B.Tech Computer Science",
      graduationYear: "2027",
      skills: "React and TypeScript",
      interestedDomain: "Web Development",
      linkedinUrl: null,
      githubUrl: null,
      portfolioUrl: null,
      motivation: "I want to learn and contribute to real projects.",
      resume: undefined,
    };

    assert.equal(internshipApplicationSubmissionSchema.safeParse(validInternship).success, false);
  });
});