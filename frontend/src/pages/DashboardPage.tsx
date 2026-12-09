import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  FileDown,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { CvData } from '../types/cv';
import { AppHeader } from '../components/layout/AppHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { ConfirmModal } from '../components/ui/ConfirmModal';

function formatDate(iso?: string): string {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [cvs, setCvs] = useState<CvData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CvData | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCvs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success: boolean; cvs: CvData[] }>('/cvs');
      setCvs(res.cvs || []);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to load saved CVs.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCvs();
  }, [loadCvs]);

  const filteredCvs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cvs;
    return cvs.filter(
      (cv) =>
        cv.title.toLowerCase().includes(q) ||
        (cv.personalInfo?.fullName || '').toLowerCase().includes(q) ||
        cv.skills.some((s) => s.toLowerCase().includes(q)),
    );
  }, [cvs, search]);

  const handleDuplicate = async (cv: CvData) => {
    if (!cv._id) return;
    setBusyId(cv._id);
    try {
      const res = await api.post<{ success: boolean; cv: CvData }>(`/cvs/${cv._id}/duplicate`, {});
      setCvs((prev) => [res.cv, ...prev]);
      showToast('CV duplicated.', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to duplicate CV.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async (cv: CvData, format: 'pdf' | 'docx') => {
    if (!cv._id) return;
    setBusyId(`${cv._id}-${format}`);
    try {
      const safeName = (cv.personalInfo?.fullName || cv.title || 'ATS_CV')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      await api.downloadFile(`/cvs/${cv._id}/export/${format}`, `${safeName}_CV.${format}`);
      showToast(`${format.toUpperCase()} downloaded.`, 'success');
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : `Failed to export ${format.toUpperCase()}.`,
        'error',
      );
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await api.delete(`/cvs/${deleteTarget._id}`);
      setCvs((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      showToast('CV deleted.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete CV.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-[#171A1F] dark:bg-[#0F1117] dark:text-[#F3F4F6]">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#171A1F] dark:text-[#F3F4F6]">
              Welcome{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}
            </h1>
            <p className="mt-1 text-sm text-[#667085] dark:text-[#9CA3AF]">
              Create, tailor and check CVs for internships and entry-level roles.
            </p>
          </div>
          <Button
            onClick={() => navigate('/cvs/new')}
            icon={<Plus className="h-4 w-4" />}
            size="md"
          >
            New CV
          </Button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Card className="flex items-center gap-3 !p-4"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFEEFF] text-[#5145E5] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]"><FileText className="h-5 w-5" /></div><div><p className="text-xs text-[#667085] dark:text-[#9CA3AF]">Saved CVs</p><p className="text-xl font-semibold">{cvs.length}</p></div></Card>
          <Card className="flex items-center gap-3 !p-4"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F0] text-[#12805C] dark:bg-[#102D24] dark:text-[#6EE7B7]"><ShieldCheck className="h-5 w-5" /></div><div><p className="text-xs text-[#667085] dark:text-[#9CA3AF]">Best ATS score</p><p className="text-xl font-semibold">{cvs.length ? `${Math.max(0, ...cvs.map(item => item.lastAtsScore || 0))}%` : '—'}</p></div></Card>
          <Card className="flex items-center gap-3 !p-4"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1F0FF] text-[#5145E5] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]"><Target className="h-5 w-5" /></div><div><p className="text-xs text-[#667085] dark:text-[#9CA3AF]">Last job match</p><p className="text-sm font-semibold text-[#667085] dark:text-[#9CA3AF]">Not checked</p></div></Card>
        </div>

        {/* Search bar when user has CVs */}
        {cvs.length > 0 && (
          <div className="mt-6 flex items-center gap-3">
            <div className="relative max-w-sm flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#667085] dark:text-[#9CA3AF]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved CVs by title or skill..."
                aria-label="Search saved CVs"
                className="w-full rounded-[10px] border border-[#E3E6EC] bg-white py-2 pr-3 pl-9 text-sm text-[#171A1F] placeholder-[#667085]/70 focus:border-[#5145E5] focus:outline-none focus:ring-2 focus:ring-[#5145E5]/20 dark:border-[#2A2F3D] dark:bg-[#181B23] dark:text-[#F3F4F6] dark:placeholder-[#9CA3AF]/60"
              />
            </div>
            <span className="text-xs text-[#667085] dark:text-[#9CA3AF]">
              {filteredCvs.length} {filteredCvs.length === 1 ? 'CV' : 'CVs'}
            </span>
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <Card key={n} className="animate-pulse space-y-3">
                <div className="h-5 w-2/3 rounded bg-[#E3E6EC] dark:bg-[#2A2F3D]" />
                <div className="h-4 w-1/2 rounded bg-[#F6F7FB] dark:bg-[#222634]" />
                <div className="h-9 w-full rounded bg-[#F6F7FB] dark:bg-[#222634]" />
              </Card>
            ))}
          </div>
        ) : cvs.length === 0 ? (
          <Card className="mt-8 flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFEEFF] text-[#5145E5] dark:bg-[#1E1F3B] dark:text-[#A5B4FC]">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              Create your first CV
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#667085] dark:text-[#9CA3AF]">
              Create your first single-column ATS-friendly CV tailored for ICT internships or
              graduate software roles.
            </p>
            <Button
              className="mt-5"
              onClick={() => navigate('/cvs/new')}
              icon={<Plus className="h-4 w-4" />}
            >
              Create a new CV
            </Button>
          </Card>
        ) : filteredCvs.length === 0 ? (
          <Card className="mt-8 py-10 text-center">
            <p className="text-sm text-[#667085] dark:text-[#9CA3AF]">
              No saved CVs matched &ldquo;{search}&rdquo;.
            </p>
          </Card>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCvs.map((cv) => {
              const score = typeof cv.lastAtsScore === 'number' ? cv.lastAtsScore : null;
              return (
                <Card key={cv._id} className="flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/cvs/${cv._id}/edit`}
                        className="text-base font-semibold text-[#171A1F] hover:text-[#5145E5] dark:text-[#F3F4F6] dark:hover:text-[#A5B4FC]"
                      >
                        {cv.title || 'Untitled CV'}
                      </Link>
                      {score !== null && (
                        <Badge variant={score >= 75 ? 'pass' : 'warning'}>
                          ATS {score}%
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-[#667085] dark:text-[#9CA3AF]">
                      {cv.personalInfo?.fullName || 'No name set'} &middot; Updated{' '}
                      {formatDate(cv.updatedAt)}
                    </p>

                    {cv.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {cv.skills.slice(0, 5).map((skill) => (
                          <Badge key={skill} variant="neutral">
                            {skill}
                          </Badge>
                        ))}
                        {cv.skills.length > 5 && (
                          <Badge variant="neutral">+{cv.skills.length - 5}</Badge>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E3E6EC] pt-3 dark:border-[#2A2F3D]">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => navigate(`/cvs/${cv._id}/edit`)}
                      icon={<Pencil className="h-3.5 w-3.5" />}
                    >
                      Open
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyId === `${cv._id}-pdf`}
                      onClick={() => handleExport(cv, 'pdf')}
                      icon={<FileDown className="h-3.5 w-3.5" />}
                      title="Download PDF"
                    >
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={busyId === `${cv._id}-docx`}
                      onClick={() => handleExport(cv, 'docx')}
                      icon={<FileDown className="h-3.5 w-3.5" />}
                      title="Download Word (.docx)"
                    >
                      DOCX
                    </Button>
                    <div className="ml-auto flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(cv)}
                        disabled={busyId === cv._id}
                        aria-label={`Duplicate ${cv.title}`}
                        title="Duplicate CV"
                        className="cursor-pointer rounded-[8px] p-1.5 text-[#667085] hover:bg-[#F6F7FB] hover:text-[#171A1F] dark:text-[#9CA3AF] dark:hover:bg-[#222634] dark:hover:text-[#F3F4F6]"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cv)}
                        aria-label={`Delete ${cv.title}`}
                        title="Delete CV"
                        className="cursor-pointer rounded-[8px] p-1.5 text-[#667085] hover:bg-red-50 hover:text-red-600 dark:text-[#9CA3AF] dark:hover:bg-red-950/50 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete saved CV?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title || 'this CV'}"? This action cannot be undone.`}
        confirmLabel="Delete CV"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
