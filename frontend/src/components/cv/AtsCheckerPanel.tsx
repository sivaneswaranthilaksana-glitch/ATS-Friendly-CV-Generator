import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { api, ApiError } from '../../services/api';
import type { AtsResult, CvData } from '../../types/cv';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface AtsCheckerPanelProps {
  cv: CvData;
  onScoreUpdate?: (score: number) => void;
}

function sanitizeCvForCheck(cv: CvData): CvData {
  return {
    ...cv,
    education: cv.education.filter((e) => e.institution.trim() && e.degree.trim()),
    projects: cv.projects.filter((p) => p.title.trim()),
    experience: cv.experience.filter((ex) => ex.jobTitle.trim() && ex.company.trim()),
    certifications: cv.certifications.filter((c) => c.name.trim()),
  };
}

export function AtsCheckerPanel({ cv, onScoreUpdate }: AtsCheckerPanelProps) {
  const [result, setResult] = useState<AtsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runCheck = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.post<{ success: boolean } & AtsResult>('/ats/check', {
        cvData: sanitizeCvForCheck(cv),
      });
      setResult(res);
      onScoreUpdate?.(res.score);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to run ATS readiness checks.');
    } finally {
      setLoading(false);
    }
  }, [cv, onScoreUpdate]);

  useEffect(() => {
    runCheck();
  }, [runCheck]);

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              ATS readiness
            </h2>
            {result ? (
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-[40px] leading-none font-bold tracking-tight text-[#4F46E6] dark:text-[#A5B4FC]">
                  {result.score}%
                </span>
                <span className="text-xs font-medium text-[#667085] dark:text-[#9CA3AF]">
                  {result.passedCount} passed &middot; {result.warningCount} warning
                  {result.warningCount === 1 ? '' : 's'}
                </span>
              </div>
            ) : (
              <div className="mt-2 h-10 w-24 animate-pulse rounded bg-[#EDEDFC] dark:bg-[#1E1F3B]" />
            )}
          </div>

          <Button
            size="sm"
            variant="secondary"
            loading={loading}
            onClick={runCheck}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Re-check
          </Button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#667085] dark:text-[#9CA3AF]">
          {result?.disclaimer ||
            "Rule-based checks, weighted by importance. Guidance, not a guarantee for every employer's ATS."}
        </p>

        {/* Visual progress bar */}
        {result && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F6F7FB] dark:bg-[#11141B]">
            <div
              className="h-full rounded-full bg-[#4F46E6] transition-all duration-300 dark:bg-[#635BFF]"
              style={{ width: `${result.score}%` }}
            />
          </div>
        )}
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </Card>
      )}

      {result && (
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#171A1F] dark:text-[#F3F4F6]">Checks</h3>
            <span className="inline-flex items-center gap-1 text-xs text-[#667085] dark:text-[#9CA3AF]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Single-column ATS rules
            </span>
          </div>

          <div className="space-y-3">
            {result.checks.map((check) => (
              <div
                key={check.id}
                className="rounded-[12px] border border-[#E3E6EC] bg-[#F6F7FB]/60 p-3.5 dark:border-[#2A2F3D] dark:bg-[#11141B]/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Badge variant={check.status === 'pass' ? 'pass' : 'warning'}>
                      {check.status === 'pass' ? 'Pass' : 'Warning'}
                    </Badge>
                    <span className="text-sm font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
                      {check.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-[#667085] dark:text-[#9CA3AF]">
                    Weight {check.weight}%
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#667085] dark:text-[#9CA3AF]">
                  {check.message}
                </p>

                {check.recommendation && (
                  <p className="mt-1.5 rounded-[8px] bg-white px-2.5 py-2 text-xs text-[#171A1F] dark:bg-[#181B23] dark:text-[#E5E7EB]">
                    <span className="font-semibold text-[#A15C08] dark:text-[#FCD34D]">
                      Recommendation:{' '}
                    </span>
                    {check.recommendation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
