import { useState, type KeyboardEvent } from 'react';
import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import { api, ApiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type {
  AiSuggestionResult,
  CertificationEntry,
  CvData,
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
} from '../../types/cv';
import { Card } from '../ui/Card';
import { Input, Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { AiSuggestionBox } from './AiSuggestionBox';

interface CvBuilderFormProps {
  cv: CvData;
  onChange: (updated: CvData) => void;
  validationErrors: Record<string, string>;
}

export function CvBuilderForm({ cv, onChange, validationErrors }: CvBuilderFormProps) {
  const { showToast } = useToast();

  // Skill input state (supports comma-separated entry AND tag chips)
  const [skillInput, setSkillInput] = useState('');
  const [commaSkillsDraft, setCommaSkillsDraft] = useState(cv.skills.join(', '));

  // AI suggestion state keyed by field identifier ('summary', 'project-0', 'experience-0', etc.)
  const [aiLoadingKey, setAiLoadingKey] = useState<string | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<Record<string, AiSuggestionResult>>({});

  const updatePersonal = (field: keyof CvData['personalInfo'], value: string) => {
    onChange({
      ...cv,
      personalInfo: {
        ...cv.personalInfo,
        [field]: value,
      },
    });
  };

  // --- Skills helpers ---
  const syncSkillsFromString = (raw: string) => {
    setCommaSkillsDraft(raw);
    const seen = new Set<string>();
    const parsed: string[] = [];
    for (const part of raw.split(',')) {
      const trimmed = part.trim();
      const key = trimmed.toLowerCase();
      if (trimmed && !seen.has(key)) {
        seen.add(key);
        parsed.push(trimmed);
      }
    }
    onChange({ ...cv, skills: parsed });
  };

  const addSkillChips = (raw: string) => {
    const incoming = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    const next = [...cv.skills];
    incoming.forEach((s) => {
      if (!next.some((existing) => existing.toLowerCase() === s.toLowerCase())) {
        next.push(s);
      }
    });
    onChange({ ...cv, skills: next });
    setCommaSkillsDraft(next.join(', '));
    setSkillInput('');
  };

  const removeSkill = (skillToRemove: string) => {
    const next = cv.skills.filter((s) => s !== skillToRemove);
    onChange({ ...cv, skills: next });
    setCommaSkillsDraft(next.join(', '));
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkillChips(skillInput);
    }
  };

  // --- AI Suggestion requester ---
  const requestAi = async (
    key: string,
    fieldType: 'summary' | 'project' | 'experience',
    text: string,
    contextLabel = '',
  ) => {
    if (text.trim().length < 10) {
      showToast('Enter at least 10 characters before requesting an AI suggestion.', 'error');
      return;
    }
    setAiLoadingKey(key);
    try {
      const res = await api.post<{ success: boolean } & AiSuggestionResult>('/ai/suggest', {
        fieldType,
        text: text.trim(),
        contextLabel,
      });
      setAiSuggestions((prev) => ({ ...prev, [key]: res }));
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Unable to generate AI suggestion right now.',
        'error',
      );
    } finally {
      setAiLoadingKey(null);
    }
  };

  const dismissSuggestion = (key: string) => {
    setAiSuggestions((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // --- Education CRUD ---
  const addEducation = () => {
    const empty: EducationEntry = {
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      gpaOrGrade: '',
      description: '',
    };
    onChange({ ...cv, education: [...cv.education, empty] });
  };

  const updateEducation = (index: number, patch: Partial<EducationEntry>) => {
    const next = cv.education.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange({ ...cv, education: next });
  };

  const removeEducation = (index: number) => {
    onChange({ ...cv, education: cv.education.filter((_, i) => i !== index) });
  };

  // --- Projects CRUD ---
  const addProject = () => {
    const empty: ProjectEntry = {
      title: '',
      role: '',
      technologies: [],
      startDate: '',
      endDate: '',
      description: '',
      url: '',
    };
    onChange({ ...cv, projects: [...cv.projects, empty] });
  };

  const updateProject = (index: number, patch: Partial<ProjectEntry>) => {
    const next = cv.projects.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange({ ...cv, projects: next });
  };

  const removeProject = (index: number) => {
    onChange({ ...cv, projects: cv.projects.filter((_, i) => i !== index) });
    dismissSuggestion(`project-${index}`);
  };

  // --- Work Experience CRUD ---
  const addExperience = () => {
    const empty: ExperienceEntry = {
      jobTitle: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      description: '',
    };
    onChange({ ...cv, experience: [...cv.experience, empty] });
  };

  const updateExperience = (index: number, patch: Partial<ExperienceEntry>) => {
    const next = cv.experience.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange({ ...cv, experience: next });
  };

  const removeExperience = (index: number) => {
    onChange({ ...cv, experience: cv.experience.filter((_, i) => i !== index) });
    dismissSuggestion(`experience-${index}`);
  };

  // --- Certifications CRUD ---
  const addCertification = () => {
    const empty: CertificationEntry = {
      name: '',
      issuer: '',
      issueDate: '',
      credentialId: '',
    };
    onChange({ ...cv, certifications: [...cv.certifications, empty] });
  };

  const updateCertification = (index: number, patch: Partial<CertificationEntry>) => {
    const next = cv.certifications.map((item, i) => (i === index ? { ...item, ...patch } : item));
    onChange({ ...cv, certifications: next });
  };

  const removeCertification = (index: number) => {
    onChange({ ...cv, certifications: cv.certifications.filter((_, i) => i !== index) });
  };

  const summaryLength = cv.summary.trim().length;

  return (
    <div className="space-y-4">
      {/* CV Title */}
      <Card>
        <Input
          label="CV document title"
          placeholder="e.g. Software Engineering Intern CV"
          value={cv.title}
          onChange={(e) => onChange({ ...cv, title: e.target.value })}
          error={validationErrors.title}
        />
      </Card>

      {/* 1. Personal Details */}
      <Card>
        <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
          Personal details
        </h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
          <Input
            label="Full name *"
            placeholder="Nimal Perera"
            value={cv.personalInfo.fullName}
            onChange={(e) => updatePersonal('fullName', e.target.value)}
            error={validationErrors.fullName}
          />
          <Input
            label="Email *"
            type="email"
            placeholder="nimal@example.com"
            value={cv.personalInfo.email}
            onChange={(e) => updatePersonal('email', e.target.value)}
            error={validationErrors.email}
          />
          <Input
            label="Phone *"
            placeholder="07X XXX XXXX"
            value={cv.personalInfo.phone}
            onChange={(e) => updatePersonal('phone', e.target.value)}
            error={validationErrors.phone}
          />
          <Input
            label="Location"
            placeholder="Colombo, Sri Lanka"
            value={cv.personalInfo.location}
            onChange={(e) => updatePersonal('location', e.target.value)}
          />
          <Input
            label="LinkedIn URL"
            placeholder="linkedin.com/in/nimal-perera"
            value={cv.personalInfo.linkedin}
            onChange={(e) => updatePersonal('linkedin', e.target.value)}
          />
          <Input
            label="GitHub URL"
            placeholder="github.com/nimalperera"
            value={cv.personalInfo.github}
            onChange={(e) => updatePersonal('github', e.target.value)}
          />
          <div className="sm:col-span-2">
            <Input
              label="Portfolio / Website"
              placeholder="nimalperera.dev"
              value={cv.personalInfo.portfolio}
              onChange={(e) => updatePersonal('portfolio', e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* 2. Professional Summary */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
            Professional summary
          </h2>
          <span
            className={`text-xs ${
              summaryLength >= 60 && summaryLength <= 600
                ? 'text-[#12805C] dark:text-[#6EE7B7]'
                : 'text-[#667085] dark:text-[#9CA3AF]'
            }`}
          >
            {summaryLength}/600 chars
          </span>
        </div>

        <div className="mt-3">
          <Textarea
            rows={4}
            placeholder="Final-year ICT undergraduate who builds web applications with React and Node.js."
            value={cv.summary}
            onChange={(e) => onChange({ ...cv, summary: e.target.value })}
            aria-label="Professional summary"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Button
            size="sm"
            variant="secondary"
            loading={aiLoadingKey === 'summary'}
            onClick={() => requestAi('summary', 'summary', cv.summary)}
            icon={<Sparkles className="h-3.5 w-3.5 text-[#4F46E6] dark:text-[#A5B4FC]" />}
          >
            Suggest with AI
          </Button>
          <span className="text-[11px] text-[#667085] dark:text-[#9CA3AF]">
            Recommended: 60&ndash;600 characters
          </span>
        </div>

        {aiSuggestions.summary && (
          <AiSuggestionBox
            suggestion={aiSuggestions.summary}
            onAccept={(acceptedText) => {
              onChange({ ...cv, summary: acceptedText });
              dismissSuggestion('summary');
              showToast('Summary updated with your reviewed suggestion.', 'success');
            }}
            onDismiss={() => dismissSuggestion('summary')}
          />
        )}
      </Card>

      {/* 3. Education */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              Education
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">
              Add your degree, university, and relevant coursework.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={addEducation}
            icon={<Plus className="h-3.5 w-3.5" />}
          >
            Add education
          </Button>
        </div>

        {cv.education.length === 0 ? (
          <p className="mt-4 rounded-[10px] border border-dashed border-[#E3E6EC] px-4 py-5 text-center text-xs text-[#667085] dark:border-[#2A2F3D] dark:text-[#9CA3AF]">
            No education entries added yet. Click &ldquo;Add education&rdquo; to begin.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {cv.education.map((edu, idx) => (
              <div
                key={edu._id || `edu-form-${idx}`}
                className="rounded-[12px] border border-[#E3E6EC] bg-[#F6F7FB]/50 p-4 dark:border-[#2A2F3D] dark:bg-[#11141B]/60"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#667085] dark:text-[#9CA3AF]">
                    Education #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeEducation(idx)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Institution *"
                    placeholder="University of Vavuniya"
                    value={edu.institution}
                    onChange={(e) => updateEducation(idx, { institution: e.target.value })}
                    error={validationErrors[`education.${idx}.institution`]}
                  />
                  <Input
                    label="Degree *"
                    placeholder="BSc (Hons)"
                    value={edu.degree}
                    onChange={(e) => updateEducation(idx, { degree: e.target.value })}
                    error={validationErrors[`education.${idx}.degree`]}
                  />
                  <Input
                    label="Field of study"
                    placeholder="Information and Communication Technology"
                    value={edu.fieldOfStudy}
                    onChange={(e) => updateEducation(idx, { fieldOfStudy: e.target.value })}
                  />
                  <Input
                    label="GPA / Grade"
                    placeholder="3.65 / 4.00"
                    value={edu.gpaOrGrade}
                    onChange={(e) => updateEducation(idx, { gpaOrGrade: e.target.value })}
                  />
                  <Input
                    label="Start date"
                    placeholder="2022"
                    value={edu.startDate}
                    onChange={(e) => updateEducation(idx, { startDate: e.target.value })}
                  />
                  <Input
                    label="End date (or expected)"
                    placeholder="2026"
                    value={edu.endDate}
                    onChange={(e) => updateEducation(idx, { endDate: e.target.value })}
                  />
                  <div className="sm:col-span-2">
                    <Textarea
                      label="Relevant coursework / notes"
                      rows={2}
                      placeholder="Software Engineering, Data Structures, Web Technologies, Database Systems"
                      value={edu.description}
                      onChange={(e) => updateEducation(idx, { description: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 4. Skills */}
      <Card>
        <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">Skills</h2>
        <div className="mt-3 space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                label="Add skills"
                hint="Type a skill and press Enter, or paste comma-separated skills below."
                placeholder="e.g. TypeScript, Docker"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
              />
            </div>
            <div className="self-end">
              <Button
                variant="secondary"
                size="md"
                onClick={() => addSkillChips(skillInput)}
                disabled={!skillInput.trim()}
              >
                Add
              </Button>
            </div>
          </div>

          <Textarea
            label="Comma-separated"
            rows={2}
            placeholder="React, Node.js, Express, MongoDB, Python, Git"
            value={commaSkillsDraft}
            onChange={(e) => syncSkillsFromString(e.target.value)}
          />

          {cv.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {cv.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-full bg-[#EDEDFC] px-2.5 py-1 text-xs font-medium text-[#4F46E6] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="cursor-pointer rounded-full p-0.5 hover:bg-[#4F46E6]/15"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* 5. Academic Projects */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              Academic projects
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">
              Highlight software projects, technologies used, and your contribution.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={addProject}
            icon={<Plus className="h-3.5 w-3.5" />}
          >
            Add project
          </Button>
        </div>

        {cv.projects.length === 0 ? (
          <p className="mt-4 rounded-[10px] border border-dashed border-[#E3E6EC] px-4 py-5 text-center text-xs text-[#667085] dark:border-[#2A2F3D] dark:text-[#9CA3AF]">
            No projects added yet. Academic projects help ICT undergraduates stand out.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {cv.projects.map((proj, idx) => {
              const aiKey = `project-${idx}`;
              return (
                <div
                  key={proj._id || `proj-form-${idx}`}
                  className="rounded-[12px] border border-[#E3E6EC] bg-[#F6F7FB]/50 p-4 dark:border-[#2A2F3D] dark:bg-[#11141B]/60"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#667085] dark:text-[#9CA3AF]">
                      Project #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeProject(idx)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Project title *"
                      placeholder="Study Time Tracker"
                      value={proj.title}
                      onChange={(e) => updateProject(idx, { title: e.target.value })}
                      error={validationErrors[`projects.${idx}.title`]}
                    />
                    <Input
                      label="Your role"
                      placeholder="Full-Stack Developer"
                      value={proj.role}
                      onChange={(e) => updateProject(idx, { role: e.target.value })}
                    />
                    <Input
                      label="Technologies (comma-separated)"
                      placeholder="React, Node.js, MongoDB"
                      value={proj.technologies.join(', ')}
                      onChange={(e) =>
                        updateProject(idx, {
                          technologies: e.target.value
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                    <Input
                      label="Repository / Demo URL"
                      placeholder="https://github.com/username/project"
                      value={proj.url}
                      onChange={(e) => updateProject(idx, { url: e.target.value })}
                    />
                    <Input
                      label="Start date"
                      placeholder="Jan 2026"
                      value={proj.startDate}
                      onChange={(e) => updateProject(idx, { startDate: e.target.value })}
                    />
                    <Input
                      label="End date"
                      placeholder="Apr 2026"
                      value={proj.endDate}
                      onChange={(e) => updateProject(idx, { endDate: e.target.value })}
                    />
                    <div className="sm:col-span-2">
                      <Textarea
                        label="Project description"
                        rows={3}
                        placeholder="Web app for logging study sessions and distractions, built with React and MongoDB."
                        value={proj.description}
                        onChange={(e) => updateProject(idx, { description: e.target.value })}
                      />
                      <div className="mt-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={aiLoadingKey === aiKey}
                          onClick={() =>
                            requestAi(aiKey, 'project', proj.description, proj.title)
                          }
                          icon={
                            <Sparkles className="h-3.5 w-3.5 text-[#4F46E6] dark:text-[#A5B4FC]" />
                          }
                        >
                          Suggest with AI
                        </Button>
                      </div>
                      {aiSuggestions[aiKey] && (
                        <AiSuggestionBox
                          suggestion={aiSuggestions[aiKey]}
                          onAccept={(acceptedText) => {
                            updateProject(idx, { description: acceptedText });
                            dismissSuggestion(aiKey);
                            showToast('Project description updated.', 'success');
                          }}
                          onDismiss={() => dismissSuggestion(aiKey)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* 6. Work Experience */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              Work experience
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">
              Include internships, part-time roles, or industrial training.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={addExperience}
            icon={<Plus className="h-3.5 w-3.5" />}
          >
            Add experience
          </Button>
        </div>

        {cv.experience.length === 0 ? (
          <p className="mt-4 rounded-[10px] border border-dashed border-[#E3E6EC] px-4 py-5 text-center text-xs text-[#667085] dark:border-[#2A2F3D] dark:text-[#9CA3AF]">
            No work experience entries added yet. Optional if applying for your first internship.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {cv.experience.map((exp, idx) => {
              const aiKey = `experience-${idx}`;
              return (
                <div
                  key={exp._id || `exp-form-${idx}`}
                  className="rounded-[12px] border border-[#E3E6EC] bg-[#F6F7FB]/50 p-4 dark:border-[#2A2F3D] dark:bg-[#11141B]/60"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#667085] dark:text-[#9CA3AF]">
                      Experience #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExperience(idx)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input
                      label="Job title *"
                      placeholder="Software Engineering Intern"
                      value={exp.jobTitle}
                      onChange={(e) => updateExperience(idx, { jobTitle: e.target.value })}
                      error={validationErrors[`experience.${idx}.jobTitle`]}
                    />
                    <Input
                      label="Company *"
                      placeholder="LankaTech Solutions"
                      value={exp.company}
                      onChange={(e) => updateExperience(idx, { company: e.target.value })}
                      error={validationErrors[`experience.${idx}.company`]}
                    />
                    <Input
                      label="Location"
                      placeholder="Colombo, Sri Lanka"
                      value={exp.location}
                      onChange={(e) => updateExperience(idx, { location: e.target.value })}
                    />
                    <div className="flex items-end pb-2">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#171A1F] dark:text-[#E5E7EB]">
                        <input
                          type="checkbox"
                          checked={exp.isCurrent}
                          onChange={(e) =>
                            updateExperience(idx, {
                              isCurrent: e.target.checked,
                              endDate: e.target.checked ? '' : exp.endDate,
                            })
                          }
                          className="h-4 w-4 rounded border-[#E3E6EC] accent-[#4F46E6]"
                        />
                        Currently working here
                      </label>
                    </div>
                    <Input
                      label="Start date"
                      placeholder="May 2025"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(idx, { startDate: e.target.value })}
                    />
                    <Input
                      label="End date"
                      placeholder={exp.isCurrent ? 'Present' : 'Nov 2025'}
                      disabled={exp.isCurrent}
                      value={exp.isCurrent ? 'Present' : exp.endDate}
                      onChange={(e) => updateExperience(idx, { endDate: e.target.value })}
                    />
                    <div className="sm:col-span-2">
                      <Textarea
                        label="Responsibilities & work summary"
                        rows={3}
                        placeholder="Assisted in developing REST API endpoints with Express.js and wrote React UI components."
                        value={exp.description}
                        onChange={(e) => updateExperience(idx, { description: e.target.value })}
                      />
                      <div className="mt-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={aiLoadingKey === aiKey}
                          onClick={() =>
                            requestAi(
                              aiKey,
                              'experience',
                              exp.description,
                              `${exp.jobTitle} at ${exp.company}`.trim(),
                            )
                          }
                          icon={
                            <Sparkles className="h-3.5 w-3.5 text-[#4F46E6] dark:text-[#A5B4FC]" />
                          }
                        >
                          Suggest with AI
                        </Button>
                      </div>
                      {aiSuggestions[aiKey] && (
                        <AiSuggestionBox
                          suggestion={aiSuggestions[aiKey]}
                          onAccept={(acceptedText) => {
                            updateExperience(idx, { description: acceptedText });
                            dismissSuggestion(aiKey);
                            showToast('Experience description updated.', 'success');
                          }}
                          onDismiss={() => dismissSuggestion(aiKey)}
                        />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* 7. Certifications */}
      <Card>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              Certifications
            </h2>
            <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">
              Add verified technical courses, workshops, or cloud badges.
            </p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={addCertification}
            icon={<Plus className="h-3.5 w-3.5" />}
          >
            Add certification
          </Button>
        </div>

        {cv.certifications.length === 0 ? (
          <p className="mt-4 rounded-[10px] border border-dashed border-[#E3E6EC] px-4 py-5 text-center text-xs text-[#667085] dark:border-[#2A2F3D] dark:text-[#9CA3AF]">
            No certifications added yet.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {cv.certifications.map((cert, idx) => (
              <div
                key={cert._id || `cert-form-${idx}`}
                className="rounded-[12px] border border-[#E3E6EC] bg-[#F6F7FB]/50 p-4 dark:border-[#2A2F3D] dark:bg-[#11141B]/60"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#667085] dark:text-[#9CA3AF]">
                    Certification #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCertification(idx)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label="Certification name *"
                    placeholder="AWS Certified Cloud Practitioner"
                    value={cert.name}
                    onChange={(e) => updateCertification(idx, { name: e.target.value })}
                    error={validationErrors[`certifications.${idx}.name`]}
                  />
                  <Input
                    label="Issuing organization"
                    placeholder="Amazon Web Services"
                    value={cert.issuer}
                    onChange={(e) => updateCertification(idx, { issuer: e.target.value })}
                  />
                  <Input
                    label="Issue date"
                    placeholder="Aug 2025"
                    value={cert.issueDate}
                    onChange={(e) => updateCertification(idx, { issueDate: e.target.value })}
                  />
                  <Input
                    label="Credential ID"
                    placeholder="Optional credential ID"
                    value={cert.credentialId}
                    onChange={(e) => updateCertification(idx, { credentialId: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
