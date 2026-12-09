import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileDown,
  FileText,
  Save,
  SearchCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { createEmptyCv, type CvData } from '../types/cv';
import { AppHeader } from '../components/layout/AppHeader';
import { Button } from '../components/ui/Button';
import { CvBuilderForm } from '../components/cv/CvBuilderForm';
import { CvPreview } from '../components/cv/CvPreview';
import { AtsCheckerPanel } from '../components/cv/AtsCheckerPanel';
import { JobMatchPanel } from '../components/cv/JobMatchPanel';
import { AiSuggestionsPanel } from '../components/cv/AiSuggestionsPanel';

type WorkspaceTab = 'build' | 'preview' | 'ats' | 'job' | 'ai';

function validateCv(cv: CvData): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!cv.title.trim()) errors.title = 'CV title is required.';
  if (!cv.personalInfo.fullName.trim()) errors.fullName = 'Full name is required.';
  if (!cv.personalInfo.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv.personalInfo.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (cv.personalInfo.phone.trim().length < 7) {
    errors.phone = 'Enter a valid phone number.';
  }

  cv.education.forEach((edu, idx) => {
    if (!edu.institution.trim()) errors[`education.${idx}.institution`] = 'Institution is required.';
    if (!edu.degree.trim()) errors[`education.${idx}.degree`] = 'Degree is required.';
  });

  cv.projects.forEach((proj, idx) => {
    if (!proj.title.trim()) errors[`projects.${idx}.title`] = 'Project title is required.';
  });

  cv.experience.forEach((exp, idx) => {
    if (!exp.jobTitle.trim()) errors[`experience.${idx}.jobTitle`] = 'Job title is required.';
    if (!exp.company.trim()) errors[`experience.${idx}.company`] = 'Company is required.';
  });

  cv.certifications.forEach((cert, idx) => {
    if (!cert.name.trim()) errors[`certifications.${idx}.name`] = 'Certification name is required.';
  });

  return errors;
}

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [cv, setCv] = useState<CvData>(createEmptyCv);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null);
  const [dirty, setDirty] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('build');

  useEffect(() => {
    if (!id) {
      setCv(createEmptyCv());
      setLoading(false);
      setDirty(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    api
      .get<{ success: boolean; cv: CvData }>(`/cvs/${id}`)
      .then((res) => {
        if (!cancelled) {
          setCv(res.cv);
          setDirty(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          showToast(err instanceof ApiError ? err.message : 'Unable to load CV.', 'error');
          navigate('/dashboard');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate, showToast]);

  const handleCvChange = useCallback((updated: CvData) => {
    setCv(updated);
    setDirty(true);
    setValidationErrors({});
  }, []);

  const saveCvToBackend = async (): Promise<CvData | null> => {
    const errors = validateCv(cv);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      setActiveTab('build');
      showToast('Please fix the highlighted required fields before saving.', 'error');
      return null;
    }

    setSaving(true);
    try {
      const payload = {
        title: cv.title.trim() || 'My ATS CV',
        personalInfo: cv.personalInfo,
        summary: cv.summary,
        education: cv.education,
        skills: cv.skills,
        projects: cv.projects,
        experience: cv.experience,
        certifications: cv.certifications,
      };

      let saved: CvData;
      if (cv._id) {
        const res = await api.put<{ success: boolean; cv: CvData }>(`/cvs/${cv._id}`, payload);
        saved = res.cv;
        showToast('CV saved successfully.', 'success');
      } else {
        const res = await api.post<{ success: boolean; cv: CvData }>('/cvs', payload);
        saved = res.cv;
        showToast('CV created and saved.', 'success');
        if (saved._id) {
          navigate(`/cvs/${saved._id}/edit`, { replace: true });
        }
      }

      setCv(saved);
      setDirty(false);
      return saved;
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to save CV.', 'error');
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    setExporting(format);
    try {
      let targetId = cv._id;
      if (!targetId || dirty) {
        const saved = await saveCvToBackend();
        if (!saved?._id) return;
        targetId = saved._id;
      }

      const safeName = (cv.personalInfo.fullName || cv.title || 'ATS_CV')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      await api.downloadFile(`/cvs/${targetId}/export/${format}`, `${safeName}_CV.${format}`);
      showToast(`${format.toUpperCase()} downloaded.`, 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : `Failed to export ${format.toUpperCase()}.`,
        'error',
      );
    } finally {
      setExporting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F7FB] dark:bg-[#0F1117]">
        <AppHeader />
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-[520px] animate-pulse rounded-[14px] bg-white dark:bg-[#181B23]" />
            <div className="h-[520px] animate-pulse rounded-[14px] bg-white dark:bg-[#181B23]" />
          </div>
        </div>
      </div>
    );
  }

  const desktopTab = activeTab === 'preview' ? 'build' : activeTab;

  return (
    <div className="min-h-screen bg-[#F6F7FB] pb-20 text-[#171A1F] lg:pb-10 dark:bg-[#0F1117] dark:text-[#F3F4F6]">
      <AppHeader />

      {/* Workspace sub-toolbar */}
      <div className="border-b border-[#E3E6EC] bg-white dark:border-[#2A2F3D] dark:bg-[#181B23]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#667085] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Saved CVs
            </Link>
            <span className="text-[#E3E6EC] dark:text-[#2A2F3D]">/</span>
            <span className="max-w-[200px] truncate text-sm font-semibold sm:max-w-xs">
              {cv.title || 'Untitled CV'}
            </span>
            {dirty ? (
              <span className="rounded-full bg-[#FFF3DF] px-2 py-0.5 text-[11px] font-medium text-[#A15C08] dark:bg-[#2E2211] dark:text-[#FCD34D]">
                Unsaved changes
              </span>
            ) : cv._id ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F0] px-2 py-0.5 text-[11px] font-medium text-[#12805C] dark:bg-[#102D24] dark:text-[#6EE7B7]">
                <CheckCircle2 className="h-3 w-3" />
                Saved
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              loading={exporting === 'pdf'}
              onClick={() => handleExport('pdf')}
              icon={<FileDown className="h-3.5 w-3.5" />}
            >
              Download PDF
            </Button>
            <Button
              size="sm"
              variant="secondary"
              loading={exporting === 'docx'}
              onClick={() => handleExport('docx')}
              icon={<FileDown className="h-3.5 w-3.5" />}
            >
              Download .DOCX
            </Button>
            <Button
              size="sm"
              variant="primary"
              loading={saving}
              onClick={saveCvToBackend}
              icon={<Save className="h-3.5 w-3.5" />}
            >
              Save CV
            </Button>
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <main className="mx-auto max-w-[1440px] px-4 pt-5 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.06fr_0.94fr] lg:items-start">
          {/* Left Pane: Tabs + Active Tool */}
          <div>
            {/* Desktop Tab Bar matching Figma (Build | ATS check | Job match) */}
            <div
              role="tablist"
              aria-label="CV workspace sections"
              className="mb-4 hidden items-center gap-1.5 rounded-[12px] border border-[#E3E6EC] bg-white p-1 lg:inline-flex dark:border-[#2A2F3D] dark:bg-[#181B23]"
            >
              {(
                [
                  { id: 'build', label: 'Edit CV', icon: FileText },
                  { id: 'ats', label: 'ATS Check', icon: ShieldCheck },
                  { id: 'job', label: 'Job Match', icon: SearchCheck },
                  { id: 'ai', label: 'AI Suggestions', icon: Sparkles },
                ] as const
              ).map(({ id: tabId, label, icon: Icon }) => {
                const active = desktopTab === tabId;
                return (
                  <button
                    key={tabId}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tabId)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] px-3.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#EFEEFF] text-[#5145E5] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]'
                        : 'text-[#667085] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Active view on mobile includes 'preview'; on desktop uses desktopTab */}
            <div className="lg:hidden">
              {activeTab === 'build' && (
                <CvBuilderForm
                  key={cv._id || 'new-mobile'}
                  cv={cv}
                  onChange={handleCvChange}
                  validationErrors={validationErrors}
                />
              )}
              {activeTab === 'preview' && <CvPreview cv={cv} />}
              {activeTab === 'ats' && (
                <AtsCheckerPanel
                  cv={cv}
                  onScoreUpdate={(score) =>
                    setCv((prev) => ({ ...prev, lastAtsScore: score }))
                  }
                />
              )}
              {activeTab === 'job' && <JobMatchPanel cv={cv} />}
              {activeTab === 'ai' && <AiSuggestionsPanel cv={cv} onChange={handleCvChange} />}
            </div>

            <div className="hidden lg:block">
              {desktopTab === 'build' && (
                <CvBuilderForm
                  key={cv._id || 'new-desktop'}
                  cv={cv}
                  onChange={handleCvChange}
                  validationErrors={validationErrors}
                />
              )}
              {desktopTab === 'ats' && (
                <AtsCheckerPanel
                  cv={cv}
                  onScoreUpdate={(score) =>
                    setCv((prev) => ({ ...prev, lastAtsScore: score }))
                  }
                />
              )}
              {desktopTab === 'job' && <JobMatchPanel cv={cv} />}
              {desktopTab === 'ai' && <AiSuggestionsPanel cv={cv} onChange={handleCvChange} />}
            </div>
          </div>

          {/* Right Pane: Persistent Sticky Live Preview on Desktop */}
          <aside className="hidden lg:sticky lg:top-18 lg:block">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[#667085] dark:text-[#9CA3AF]">
                Live CV preview
              </span>
              <span className="text-[11px] text-[#667085] dark:text-[#9CA3AF]">
                Updates as you type
              </span>
            </div>
            <div className="max-h-[calc(100vh-110px)] overflow-y-auto pr-1">
              <CvPreview cv={cv} />
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar matching Figma (Build | Preview | ATS check | Job match) */}
      <nav
        aria-label="Mobile CV workspace navigation"
        className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-5 border-t border-[#E3E6EC] bg-white lg:hidden dark:border-[#2A2F3D] dark:bg-[#181B23]"
      >
        {(
          [
            { id: 'build', label: 'Edit CV', icon: FileText },
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'ats', label: 'ATS', icon: ShieldCheck },
            { id: 'job', label: 'Match', icon: SearchCheck },
            { id: 'ai', label: 'AI', icon: Sparkles },
          ] as const
        ).map(({ id: tabId, label, icon: Icon }) => {
          const active = activeTab === tabId;
          return (
            <button
              key={tabId}
              type="button"
              onClick={() => setActiveTab(tabId)}
              className={`flex cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-[#5145E5] dark:text-[#A5B4FC]'
                  : 'text-[#667085] dark:text-[#9CA3AF]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
