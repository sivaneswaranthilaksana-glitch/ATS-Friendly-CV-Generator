import { useState, type FormEvent } from 'react';
import { SearchCheck } from 'lucide-react';
import { api, ApiError } from '../../services/api';
import type { CvData, JobMatchResult } from '../../types/cv';
import { Card } from '../ui/Card';
import { Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface JobMatchPanelProps {
  cv: CvData;
}

function sanitizeCvForMatch(cv: CvData): CvData {
  return {
    ...cv,
    education: cv.education.filter((e) => e.institution.trim() && e.degree.trim()),
    projects: cv.projects.filter((p) => p.title.trim()),
    experience: cv.experience.filter((ex) => ex.jobTitle.trim() && ex.company.trim()),
    certifications: cv.certifications.filter((c) => c.name.trim()),
  };
}

export function JobMatchPanel({ cv }: JobMatchPanelProps) {
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<JobMatchResult | null>(null);

  const handleAnalyse = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (jobDescription.trim().length < 20) {
      setError('Please paste a job advertisement of at least 20 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{ success: boolean } & JobMatchResult>('/job-match/analyse', {
        jobDescription: jobDescription.trim(),
        cvData: sanitizeCvForMatch(cv),
      });
      setResult(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Failed to analyse job description. Make sure the NLP service is running.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-base font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
          Job description match
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#667085] dark:text-[#9CA3AF]">
          Paste a job advertisement. The score is an estimate, not a shortlisting prediction.
        </p>

        <form onSubmit={handleAnalyse} className="mt-4 space-y-3">
          <Textarea
            rows={7}
            placeholder="Paste the job advertisement here…"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            aria-label="Job advertisement text"
            error={error}
          />
          <Button
            type="submit"
            loading={loading}
            icon={<SearchCheck className="h-4 w-4" />}
          >
            Analyse
          </Button>
        </form>
      </Card>

      {result && (
        <Card className="space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#171A1F] dark:text-[#F3F4F6]">
              Match score
            </h3>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="text-[40px] leading-none font-bold tracking-tight text-[#4F46E6] dark:text-[#A5B4FC]">
                {result.matchPercentage}%
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[#667085] dark:text-[#9CA3AF]">
              {result.matchedCount} of {result.totalKeywords} job keywords found in your CV.
            </p>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#F6F7FB] dark:bg-[#11141B]">
              <div
                className="h-full rounded-full bg-[#4F46E6] transition-all duration-300 dark:bg-[#635BFF]"
                style={{ width: `${result.matchPercentage}%` }}
              />
            </div>
          </div>

          {/* Matched keywords */}
          <div>
            <h4 className="text-xs font-semibold tracking-wide text-[#171A1F] uppercase dark:text-[#E5E7EB]">
              Matched keywords
            </h4>
            {result.matchedKeywords.length === 0 ? (
              <p className="mt-2 text-xs text-[#667085] dark:text-[#9CA3AF]">
                No matching keywords detected yet.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {result.matchedKeywords.map((kw) => (
                  <Badge key={kw} variant="pass">
                    {kw}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Missing keywords */}
          <div>
            <h4 className="text-xs font-semibold tracking-wide text-[#171A1F] uppercase dark:text-[#E5E7EB]">
              Missing keywords
            </h4>
            {result.missingKeywords.length === 0 ? (
              <p className="mt-2 text-xs text-[#12805C] dark:text-[#6EE7B7]">
                All extracted job keywords were found in your CV!
              </p>
            ) : (
              <>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.missingKeywords.map((kw) => (
                    <Badge key={kw} variant="warning">
                      {kw}
                    </Badge>
                  ))}
                </div>
                <p className="mt-2 text-xs text-[#667085] dark:text-[#9CA3AF]">
                  Add a missing term only if it is true for you.
                </p>
              </>
            )}
          </div>

          {/* Relevant suggestions */}
          {result.suggestedTerms.length > 0 && (
            <div className="rounded-[12px] border border-[#D9DBFF] bg-[#EDEDFC] p-3.5 dark:border-[#373A6B] dark:bg-[#1E1F3B]">
              <h4 className="text-xs font-semibold text-[#4F46E6] dark:text-[#A5B4FC]">
                Relevant keyword suggestions to consider
              </h4>
              <p className="mt-1 text-xs text-[#171A1F] dark:text-[#E5E7EB]">
                Prioritised technical terms from this job ad:{' '}
                <span className="font-medium">{result.suggestedTerms.join(', ')}</span>
              </p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
