import PDFDocument from 'pdfkit';

const PAGE_MARGIN = 48;
const CONTENT_WIDTH = 595.28 - PAGE_MARGIN * 2; // A4 width in pt = 595.28

function ensureSpace(doc, requiredHeight = 60) {
  if (doc.y + requiredHeight > doc.page.height - PAGE_MARGIN) {
    doc.addPage();
  }
}

function drawSectionHeading(doc, heading) {
  ensureSpace(doc, 42);
  doc.moveDown(0.55);
  doc
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .fillColor('#121212')
    .text(heading.toUpperCase(), PAGE_MARGIN, doc.y, {
      width: CONTENT_WIDTH,
    });
  const lineY = doc.y + 3;
  doc
    .strokeColor('#121212')
    .lineWidth(0.75)
    .moveTo(PAGE_MARGIN, lineY)
    .lineTo(PAGE_MARGIN + CONTENT_WIDTH, lineY)
    .stroke();
  doc.y = lineY + 7;
}

function formatDateRange(startDate, endDate, isCurrent = false) {
  const start = (startDate || '').trim();
  const end = isCurrent ? 'Present' : (endDate || '').trim();
  if (start && end) return `${start} – ${end}`;
  return start || end || '';
}

/**
 * Generates an ATS-friendly single-column PDF buffer from saved CV data.
 */
export function generateCvPdfBuffer(cv) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: PAGE_MARGIN,
          bottom: PAGE_MARGIN,
          left: PAGE_MARGIN,
          right: PAGE_MARGIN,
        },
        info: {
          Title: `${cv.personalInfo?.fullName || cv.title || 'CV'} - ATS CV`,
          Author: cv.personalInfo?.fullName || '',
        },
      });

      const chunks = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const personal = cv.personalInfo || {};
      const displayName = (personal.fullName || '').trim() || 'Your Name';

      // Header: Name
      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor('#121212')
        .text(displayName, PAGE_MARGIN, PAGE_MARGIN, { width: CONTENT_WIDTH });

      // Contact line (single-column pipe-separated)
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
        doc.moveDown(0.15);
        doc
          .font('Helvetica')
          .fontSize(9.5)
          .fillColor('#4D4D4D')
          .text(contactParts.join('  |  '), { width: CONTENT_WIDTH, lineGap: 2 });
      }

      // Summary
      if (cv.summary && cv.summary.trim()) {
        drawSectionHeading(doc, 'Summary');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#333333')
          .text(cv.summary.trim(), { width: CONTENT_WIDTH, lineGap: 2.5 });
      }

      // Education
      if (Array.isArray(cv.education) && cv.education.length > 0) {
        drawSectionHeading(doc, 'Education');
        cv.education.forEach((edu, idx) => {
          ensureSpace(doc, 48);
          const dateRange = formatDateRange(edu.startDate, edu.endDate);
          const degreeLine = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ');
          const titleParts = [degreeLine, edu.institution].filter(Boolean).join(', ');
          const fullLine = dateRange ? `${titleParts} (${dateRange})` : titleParts;

          doc
            .font('Helvetica-Bold')
            .fontSize(10)
            .fillColor('#121212')
            .text(fullLine, { width: CONTENT_WIDTH, lineGap: 1.5 });

          if (edu.gpaOrGrade) {
            doc
              .font('Helvetica')
              .fontSize(9.5)
              .fillColor('#4D4D4D')
              .text(`Grade / GPA: ${edu.gpaOrGrade}`, { width: CONTENT_WIDTH });
          }
          if (edu.description) {
            doc
              .font('Helvetica')
              .fontSize(9.5)
              .fillColor('#333333')
              .text(edu.description, { width: CONTENT_WIDTH, lineGap: 2 });
          }
          if (idx < cv.education.length - 1) doc.moveDown(0.35);
        });
      }

      // Skills
      const cleanSkills = (cv.skills || []).map((s) => s.trim()).filter(Boolean);
      if (cleanSkills.length > 0) {
        drawSectionHeading(doc, 'Skills');
        doc
          .font('Helvetica')
          .fontSize(10)
          .fillColor('#333333')
          .text(cleanSkills.join(', '), { width: CONTENT_WIDTH, lineGap: 2.5 });
      }

      // Projects
      if (Array.isArray(cv.projects) && cv.projects.length > 0) {
        drawSectionHeading(doc, 'Projects');
        cv.projects.forEach((proj, idx) => {
          ensureSpace(doc, 54);
          const dateRange = formatDateRange(proj.startDate, proj.endDate);
          const headingParts = [proj.title, proj.role].filter(Boolean).join(' — ');
          const headingLine = dateRange ? `${headingParts} (${dateRange})` : headingParts;

          doc
            .font('Helvetica-Bold')
            .fontSize(10)
            .fillColor('#121212')
            .text(headingLine, { width: CONTENT_WIDTH });

          if (Array.isArray(proj.technologies) && proj.technologies.length > 0) {
            doc
              .font('Helvetica-Oblique')
              .fontSize(9)
              .fillColor('#4D4D4D')
              .text(`Technologies: ${proj.technologies.join(', ')}`, { width: CONTENT_WIDTH });
          }
          if (proj.description) {
            doc
              .font('Helvetica')
              .fontSize(9.5)
              .fillColor('#333333')
              .text(proj.description, { width: CONTENT_WIDTH, lineGap: 2 });
          }
          if (proj.url) {
            doc
              .font('Helvetica')
              .fontSize(9)
              .fillColor('#4D4D4D')
              .text(proj.url, { width: CONTENT_WIDTH });
          }
          if (idx < cv.projects.length - 1) doc.moveDown(0.4);
        });
      }

      // Work Experience
      if (Array.isArray(cv.experience) && cv.experience.length > 0) {
        drawSectionHeading(doc, 'Experience');
        cv.experience.forEach((exp, idx) => {
          ensureSpace(doc, 54);
          const dateRange = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent);
          const headerText = [exp.jobTitle, exp.company, exp.location].filter(Boolean).join(' — ');
          const fullHeader = dateRange ? `${headerText} (${dateRange})` : headerText;

          doc
            .font('Helvetica-Bold')
            .fontSize(10)
            .fillColor('#121212')
            .text(fullHeader, { width: CONTENT_WIDTH });

          if (exp.description) {
            doc
              .font('Helvetica')
              .fontSize(9.5)
              .fillColor('#333333')
              .text(exp.description, { width: CONTENT_WIDTH, lineGap: 2 });
          }
          if (idx < cv.experience.length - 1) doc.moveDown(0.4);
        });
      }

      // Certifications
      if (Array.isArray(cv.certifications) && cv.certifications.length > 0) {
        drawSectionHeading(doc, 'Certifications');
        cv.certifications.forEach((cert, idx) => {
          ensureSpace(doc, 32);
          const parts = [cert.name, cert.issuer, cert.issueDate].filter(Boolean);
          const line = cert.credentialId ? `${parts.join(' — ')} (ID: ${cert.credentialId})` : parts.join(' — ');
          doc
            .font('Helvetica')
            .fontSize(9.5)
            .fillColor('#333333')
            .text(line, { width: CONTENT_WIDTH, lineGap: 2 });
          if (idx < cv.certifications.length - 1) doc.moveDown(0.2);
        });
      }

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
