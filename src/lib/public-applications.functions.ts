import { createServerFn } from "@tanstack/react-start";
import {
  decodeResumePayload,
  internshipApplicationSubmissionSchema,
  jobApplicationSubmissionSchema,
} from "@/lib/public-applications.validation";

const applicationFailure = (message: string) => ({ ok: false as const, message });

export const submitJobApplicationFn = createServerFn({ method: "POST" })
  .inputValidator((input) => jobApplicationSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const resume = data.resume ? decodeResumePayload(data.resume) : null;
    if (data.resume && !resume) return applicationFailure("Resume file is invalid or exceeds 5 MB.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let position = data.position;
    if (data.jobId) {
      const { data: job, error } = await supabaseAdmin
        .from("jobs")
        .select("title")
        .eq("id", data.jobId)
        .eq("status", "published")
        .maybeSingle();
      if (error || !job) return applicationFailure("This job is no longer available.");
      position = job.title;
    }

    const applicationId = crypto.randomUUID();
    const resumePath = resume ? `job-applications/${applicationId}.${resume.extension}` : null;
    if (resume && resumePath) {
      const { error } = await supabaseAdmin.storage.from("resumes").upload(
        resumePath,
        new Blob([resume.bytes], { type: resume.contentType }),
        { contentType: resume.contentType, upsert: false },
      );
      if (error) return applicationFailure("Could not securely save the resume. Please try again.");
    }

    const { data: application, error } = await supabaseAdmin
      .from("job_applications")
      .insert({
        id: applicationId,
        job_id: data.jobId,
        position,
        full_name: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        location: data.location,
        experience: data.experience,
        education: data.education,
        skills: data.skills,
        linkedin_url: data.linkedinUrl,
        github_url: data.githubUrl,
        portfolio_url: data.portfolioUrl,
        cover_letter: data.coverLetter,
        resume_path: resumePath,
        status: "NEW",
      })
      .select("application_number")
      .single();

    if (error) {
      if (resumePath) await supabaseAdmin.storage.from("resumes").remove([resumePath]);
      return applicationFailure("Could not submit the application. Please try again.");
    }

    const applicationNumber =
      application.application_number ??
      `BNF-JOB-${applicationId.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
    return { ok: true as const, applicationNumber };
  });

export const submitInternshipApplicationFn = createServerFn({ method: "POST" })
  .inputValidator((input) => internshipApplicationSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const resume = decodeResumePayload(data.resume);
    if (!resume) return applicationFailure("Resume file is invalid or exceeds 5 MB.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let programName: string | null = null;
    if (data.programId) {
      const { data: program, error } = await supabaseAdmin
        .from("learning_programs")
        .select("name")
        .eq("id", data.programId)
        .eq("status", "published")
        .maybeSingle();
      if (error || !program) return applicationFailure("This internship program is no longer available.");
      programName = program.name;
    }

    const applicationId = crypto.randomUUID();
    const resumePath = `internships/${applicationId}.${resume.extension}`;
    const { error: uploadError } = await supabaseAdmin.storage.from("resumes").upload(
      resumePath,
      new Blob([resume.bytes], { type: resume.contentType }),
      { contentType: resume.contentType, upsert: false },
    );
    if (uploadError) return applicationFailure("Could not securely save the resume. Please try again.");

    const { data: application, error } = await supabaseAdmin
      .from("internship_applications")
      .insert({
        id: applicationId,
        program_id: data.programId,
        program_name: programName,
        full_name: data.fullName,
        email: data.email.toLowerCase(),
        phone: data.phone,
        college: data.college,
        course: data.course,
        graduation_year: data.graduationYear,
        skills: data.skills,
        interested_domain: data.interestedDomain,
        linkedin_url: data.linkedinUrl,
        github_url: data.githubUrl,
        portfolio_url: data.portfolioUrl,
        motivation: data.motivation,
        resume_path: resumePath,
        status: "New",
      })
      .select("application_number")
      .single();

    if (error) {
      await supabaseAdmin.storage.from("resumes").remove([resumePath]);
      return applicationFailure("Could not submit the application. Please try again.");
    }

    const applicationNumber =
      application.application_number ??
      `BNF-APP-${applicationId.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
    return { ok: true as const, applicationNumber };
  });