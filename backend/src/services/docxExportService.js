import {
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';

const FONT_FAMILY = 'Calibri';

function formatDateRange(startDate, endDate, isCurrent = false) {
  const start = (startDate || '').trim();
  const end = isCurrent ? 'Present' : (endDate || '').trim();
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

function sectionHeading(title) {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 220, after: 90 },
    border: {
      bottom: {
        color: '121212',
        space: 3,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 21, // 10.5pt
        font: FONT_FAMILY,
        color: '121212',
      }),
    ],
  });
}

function bodyParagraph(text, { bold = false, italics = false, color = '333333', size = 20, spacingAfter = 70, keepNext = false } = {}) {
  return new Paragraph({
    keepNext,
    spacing: { after: spacingAfter, line: 276 },
    children: [
      new TextRun({
        text,
        bold,
        italics,
        size,
        font: FONT_FAMILY,
        color,
      }),
    ],
  });
}

/**
 * Generates an editable Microsoft Word (.docx) buffer matching the single-column ATS CV layout.
 */
export async function generateCvDocxBuffer(cv) {
  const personal = cv.personalInfo || {};
  const displayName = (personal.fullName || '').trim() || 'Your Name';
  const children = [];

  // Name
  children.push(
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: displayName,
          bold: true,
          size: 38, // 19pt
          font: FONT_FAMILY,
          color: '121212',
        }),
      ],
    }),
  );

  // Contact line
  const contactParts = [
    personal.email,
    personal.phone,
    personal.location,
    personal.linkedin,
    personal.github,
    personal.portfolio,
  ]
    .map((v) => (v || '').trim())
    .filter(Boolean);

  if (contactParts.length > 0) {
    children.push(
      bodyParagraph(contactParts.join('  |  '), {
        color: '4D4D4D',
        size: 19,
        spacingAfter: 120,
      }),
    );
  }

  // Summary
  if (cv.summary && cv.summary.trim()) {
    children.push(sectionHeading('Summary'));
    children.push(bodyParagraph(cv.summary.trim(), { spacingAfter: 100 }));
  }

  // Education
  if (Array.isArray(cv.education) && cv.education.length > 0) {
    children.push(sectionHeading('Education'));
    cv.education.forEach((edu) => {
      const dateRange = formatDateRange(edu.startDate, edu.endDate);
      const degreeLine = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ');
      const titleParts = [degreeLine, edu.institution].filter(Boolean).join(', ');
      const fullLine = dateRange ? `${titleParts} (${dateRange})` : titleParts;

      children.push(
        bodyParagraph(fullLine, {
          bold: true,
          color: '121212',
          spacingAfter: 35,
          keepNext: Boolean(edu.gpaOrGrade || edu.description),
        }),
      );
      if (edu.gpaOrGrade) {
        children.push(
          bodyParagraph(`Grade / GPA: ${edu.gpaOrGrade}`, {
            color: '4D4D4D',
            size: 19,
            spacingAfter: 35,
          }),
        );
      }
      if (edu.description) {
        children.push(bodyParagraph(edu.description, { size: 19, spacingAfter: 80 }));
      }
    });
  }

  // Skills
  const cleanSkills = (cv.skills || []).map((s) => s.trim()).filter(Boolean);
  if (cleanSkills.length > 0) {
    children.push(sectionHeading('Skills'));
    children.push(bodyParagraph(cleanSkills.join(', '), { spacingAfter: 100 }));
  }

  // Projects
  if (Array.isArray(cv.projects) && cv.projects.length > 0) {
    children.push(sectionHeading('Projects'));
    cv.projects.forEach((proj) => {
      const dateRange = formatDateRange(proj.startDate, proj.endDate);
      const headingParts = [proj.title, proj.role].filter(Boolean).join(' — ');
      const headingLine = dateRange ? `${headingParts} (${dateRange})` : headingParts;

      children.push(
        bodyParagraph(headingLine, {
          bold: true,
          color: '121212',
          spacingAfter: 35,
          keepNext: Boolean(proj.description || (proj.technologies && proj.technologies.length)),
        }),
      );
      if (Array.isArray(proj.technologies) && proj.technologies.length > 0) {
        children.push(
          bodyParagraph(`Technologies: ${proj.technologies.join(', ')}`, {
            italics: true,
            color: '4D4D4D',
            size: 18,
            spacingAfter: 35,
          }),
        );
      }
      if (proj.description) {
        children.push(bodyParagraph(proj.description, { size: 19, spacingAfter: 40 }));
      }
      if (proj.url) {
        children.push(
          bodyParagraph(proj.url, { color: '4D4D4D', size: 18, spacingAfter: 80 }),
        );
      }
    });
  }

  // Experience
  if (Array.isArray(cv.experience) && cv.experience.length > 0) {
    children.push(sectionHeading('Experience'));
    cv.experience.forEach((exp) => {
      const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent);
      const headerText = [exp.jobTitle, exp.company, exp.location].filter(Boolean).join(' — ');
      const fullHeader = dateRange ? `${headerText} (${dateRange})` : headerText;

      children.push(
        bodyParagraph(fullHeader, {
          bold: true,
          color: '121212',
          spacingAfter: 35,
          keepNext: Boolean(exp.description),
        }),
      );
      if (exp.description) {
        children.push(bodyParagraph(exp.description, { size: 19, spacingAfter: 80 }));
      }
    });
  }

  // Certifications
  if (Array.isArray(cv.certifications) && cv.certifications.length > 0) {
    children.push(sectionHeading('Certifications'));
    cv.certifications.forEach((cert) => {
      const parts = [cert.name, cert.issuer, cert.issueDate].filter(Boolean);
      const line = cert.credentialId
        ? `${parts.join(' — ')} (ID: ${cert.credentialId})`
        : parts.join(' — ');
      children.push(bodyParagraph(line, { size: 19, spacingAfter: 45 }));
    });
  }

  const doc = new Document({
    creator: displayName,
    title: `${displayName} - ATS CV`,
    description: 'ATS-friendly single-column CV generated by ATS CV Generator',
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720, // 0.5 inch = 720 twips
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
