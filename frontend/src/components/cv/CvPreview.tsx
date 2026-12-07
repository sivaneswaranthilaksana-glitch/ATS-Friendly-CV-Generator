import type { CvData } from '../../types/cv';

interface CvPreviewProps {
  cv: CvData;
}

function formatDateRange(startDate?: string, endDate?: string, isCurrent = false): string {
  const start = (startDate || '').trim();
  const end = isCurrent ? 'Present' : (endDate || '').trim();
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

function SectionHeading({ title }: { title: string }) {
  return (
    <h3 className="mt-4 border-b border-[#121212] pb-0.5 text-[11px] font-bold tracking-[0.06em] text-[#121212] uppercase">
      {title}
    </h3>
  );
}

export function CvPreview({ cv }: CvPreviewProps) {
  const p = cv.personalInfo;
  const displayName = (p.fullName || '').trim() || 'Your Name';
  const contactParts = [
    p.email,
    p.phone,
    p.location,
    p.linkedin,
    p.github,
    p.portfolio,
  ]
    .map((item) => (item || '').trim())
    .filter(Boolean);

  const cleanSkills = (cv.skills || []).map((s) => s.trim()).filter(Boolean);
  const hasAnyContent =
    Boolean(p.fullName.trim()) ||
    contactParts.length > 0 ||
    Boolean(cv.summary.trim()) ||
    cv.education.length > 0 ||
    cleanSkills.length > 0 ||
    cv.projects.length > 0 ||
    cv.experience.length > 0 ||
    cv.certifications.length > 0;

  return (
    <div
      aria-label="Live ATS CV Preview"
      className="rounded-[14px] border border-[#E3E6EC] bg-white p-6 text-[#121212] shadow-[0_2px_10px_rgba(16,24,40,0.06)] sm:p-8 dark:border-[#2A2F3D]"
    >
      {/* Header */}
      <div className="border-b border-transparent">
        <h2 className="text-[20px] leading-tight font-bold tracking-tight text-[#121212]">
          {displayName}
        </h2>
        {contactParts.length > 0 ? (
          <p className="mt-1 text-[11px] leading-relaxed text-[#4D4D4D]">
            {contactParts.join(' | ')}
          </p>
        ) : (
          <p className="mt-1 text-[11px] text-[#999999]">
            email@example.com | Phone | Location
          </p>
        )}
      </div>

      {!hasAnyContent ? (
        <div className="mt-8 rounded-[10px] border border-dashed border-[#E3E6EC] bg-[#F6F7FB] p-6 text-center text-xs text-[#667085]">
          Start filling in your details on the left to see your single-column ATS-friendly CV
          update live here.
        </div>
      ) : (
        <div className="space-y-1">
          {/* SUMMARY */}
          {cv.summary.trim() && (
            <section>
              <SectionHeading title="Summary" />
              <p className="mt-1.5 text-[11.5px] leading-[1.5] whitespace-pre-line text-[#333333]">
                {cv.summary.trim()}
              </p>
            </section>
          )}

          {/* EDUCATION */}
          {cv.education.length > 0 && (
            <section>
              <SectionHeading title="Education" />
              <div className="mt-1.5 space-y-2.5">
                {cv.education.map((edu, idx) => {
                  const dateRange = formatDateRange(edu.startDate, edu.endDate);
                  const degreeLine = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ');
                  const titleParts = [degreeLine, edu.institution].filter(Boolean).join(', ');
                  const heading = dateRange ? `${titleParts} (${dateRange})` : titleParts;
                  return (
                    <div key={edu._id || `edu-${idx}`}>
                      <p className="text-[11.5px] font-semibold text-[#121212]">
                        {heading || 'Degree, Institution'}
                      </p>
                      {edu.gpaOrGrade && (
                        <p className="text-[11px] text-[#4D4D4D]">
                          Grade / GPA: {edu.gpaOrGrade}
                        </p>
                      )}
                      {edu.description && (
                        <p className="mt-0.5 text-[11px] leading-[1.45] whitespace-pre-line text-[#333333]">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* SKILLS */}
          {cleanSkills.length > 0 && (
            <section>
              <SectionHeading title="Skills" />
              <p className="mt-1.5 text-[11.5px] leading-[1.5] text-[#333333]">
                {cleanSkills.join(', ')}
              </p>
            </section>
          )}

          {/* PROJECTS */}
          {cv.projects.length > 0 && (
            <section>
              <SectionHeading title="Projects" />
              <div className="mt-1.5 space-y-2.5">
                {cv.projects.map((proj, idx) => {
                  const dateRange = formatDateRange(proj.startDate, proj.endDate);
                  const titleParts = [proj.title, proj.role].filter(Boolean).join(' — ');
                  const heading = dateRange ? `${titleParts} (${dateRange})` : titleParts;
                  return (
                    <div key={proj._id || `proj-${idx}`}>
                      <p className="text-[11.5px] font-semibold text-[#121212]">
                        {heading || 'Project Title'}
                      </p>
                      {proj.technologies && proj.technologies.length > 0 && (
                        <p className="text-[10.5px] italic text-[#4D4D4D]">
                          Technologies: {proj.technologies.join(', ')}
                        </p>
                      )}
                      {proj.description && (
                        <p className="mt-0.5 text-[11px] leading-[1.45] whitespace-pre-line text-[#333333]">
                          {proj.description}
                        </p>
                      )}
                      {proj.url && (
                        <p className="mt-0.5 text-[10.5px] break-all text-[#4D4D4D]">{proj.url}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* EXPERIENCE */}
          {cv.experience.length > 0 && (
            <section>
              <SectionHeading title="Experience" />
              <div className="mt-1.5 space-y-2.5">
                {cv.experience.map((exp, idx) => {
                  const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent);
                  const headerParts = [exp.jobTitle, exp.company, exp.location]
                    .filter(Boolean)
                    .join(' — ');
                  const heading = dateRange ? `${headerParts} (${dateRange})` : headerParts;
                  return (
                    <div key={exp._id || `exp-${idx}`}>
                      <p className="text-[11.5px] font-semibold text-[#121212]">
                        {heading || 'Job Title — Company'}
                      </p>
                      {exp.description && (
                        <p className="mt-0.5 text-[11px] leading-[1.45] whitespace-pre-line text-[#333333]">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* CERTIFICATIONS */}
          {cv.certifications.length > 0 && (
            <section>
              <SectionHeading title="Certifications" />
              <div className="mt-1.5 space-y-1">
                {cv.certifications.map((cert, idx) => {
                  const parts = [cert.name, cert.issuer, cert.issueDate].filter(Boolean);
                  const line = cert.credentialId
                    ? `${parts.join(' — ')} (ID: ${cert.credentialId})`
                    : parts.join(' — ');
                  return (
                    <p key={cert._id || `cert-${idx}`} className="text-[11px] text-[#333333]">
                      {line || 'Certification Name'}
                    </p>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
