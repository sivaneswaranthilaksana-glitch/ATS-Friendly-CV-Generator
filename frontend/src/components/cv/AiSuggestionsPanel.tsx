import { useState } from 'react';
import { AlertTriangle, Check, Pencil, Sparkles, X } from 'lucide-react';
import { api, ApiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { AiSuggestionResult, CvData } from '../../types/cv';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface Props { cv: CvData; onChange: (updated: CvData) => void; }
type Target = 'summary' | `project-${number}` | `experience-${number}`;

export function AiSuggestionsPanel({ cv, onChange }: Props) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, AiSuggestionResult>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<Record<string, boolean>>({});

  const sourceFor = (key: Target) => {
    if (key === 'summary') return { fieldType: 'summary' as const, text: cv.summary, contextLabel: 'Professional summary' };
    if (key.startsWith('project-')) {
      const index = Number(key.split('-')[1]); const item = cv.projects[index];
      return { fieldType: 'project' as const, text: item?.description || '', contextLabel: item?.title || 'Academic project' };
    }
    const index = Number(key.split('-')[1]); const item = cv.experience[index];
    return { fieldType: 'experience' as const, text: item?.description || '', contextLabel: item?.jobTitle || 'Work experience' };
  };
  const request = async (key: Target) => {
    const source = sourceFor(key);
    if (source.text.trim().length < 10) { showToast('Add at least 10 characters before requesting a suggestion.', 'error'); return; }
    setLoading(key);
    try {
      const result = await api.post<{ success: boolean } & AiSuggestionResult>('/ai/suggest', source);
      setResults(prev => ({ ...prev, [key]: result }));
      setDrafts(prev => ({ ...prev, [key]: result.suggestedText }));
    } catch (error) { showToast(error instanceof ApiError ? error.message : 'Unable to generate an AI suggestion.', 'error'); }
    finally { setLoading(null); }
  };
  const accept = (key: Target) => {
    const value = (drafts[key] || results[key]?.suggestedText || '').trim();
    if (!value) return;
    if (key === 'summary') onChange({ ...cv, summary: value });
    else if (key.startsWith('project-')) { const index = Number(key.split('-')[1]); onChange({ ...cv, projects: cv.projects.map((item, i) => i === index ? { ...item, description: value } : item) }); }
    else { const index = Number(key.split('-')[1]); onChange({ ...cv, experience: cv.experience.map((item, i) => i === index ? { ...item, description: value } : item) }); }
    setResults(prev => { const next = { ...prev }; delete next[key]; return next; });
    showToast('Suggestion accepted. Save your CV to keep the change.', 'success');
  };
  const renderTarget = (key: Target, title: string, original: string) => {
    const result = results[key];
    return <Card key={key} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs text-[#667085] dark:text-[#9CA3AF]">AI only rewords the information you supplied.</p></div><Button size="sm" onClick={() => request(key)} loading={loading === key} icon={<Sparkles className="h-3.5 w-3.5" />}>Improve with AI</Button></div>
      <div className="rounded-lg border border-[#E3E6EC] bg-[#F8F9FC] p-3 text-xs leading-relaxed dark:border-[#2A2F3D] dark:bg-[#11141B]"><span className="mb-1 block font-semibold text-[#667085] dark:text-[#9CA3AF]">YOUR ORIGINAL</span>{original || 'Add your content in the Edit CV tab first.'}</div>
      {result && <div className="rounded-lg border border-[#D9DBFF] bg-[#F1F0FF] p-3 dark:border-[#373A6B] dark:bg-[#1E1F3B]"><div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#5145E5]"><Sparkles className="h-3.5 w-3.5"/> AI SUGGESTION</div>{result.warnings.length > 0 && <div className="mb-2 space-y-1 text-xs text-amber-700 dark:text-amber-300">{result.warnings.map((warning, i) => <p key={i} className="flex gap-1"><AlertTriangle className="h-3.5 w-3.5 shrink-0"/>{warning}</p>)}</div>}{editing[key] ? <textarea className="w-full rounded-md border border-[#D9DBFF] bg-white p-2 text-xs text-slate-900 dark:bg-[#11141B] dark:text-white" rows={4} value={drafts[key] || result.suggestedText} onChange={e => setDrafts(prev => ({ ...prev, [key]: e.target.value }))}/> : <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-100">{drafts[key] || result.suggestedText}</p>}<div className="mt-3 flex flex-wrap gap-2"><Button size="sm" onClick={() => accept(key)} icon={<Check className="h-3.5 w-3.5"/>}>Accept</Button><Button size="sm" variant="secondary" onClick={() => setEditing(prev => ({ ...prev, [key]: !prev[key] }))} icon={<Pencil className="h-3.5 w-3.5"/>}>{editing[key] ? 'Preview' : 'Edit'}</Button><Button size="sm" variant="ghost" onClick={() => setResults(prev => { const next = { ...prev }; delete next[key]; return next; })} icon={<X className="h-3.5 w-3.5"/>}>Reject</Button></div></div>}
    </Card>;
  };
  return <section className="space-y-4"><div><h2 className="text-lg font-semibold">AI Suggestions</h2><p className="mt-1 text-xs text-[#667085] dark:text-[#9CA3AF]">Review every suggestion before accepting. AI must not add skills, dates, tools, responsibilities or results that you did not provide.</p></div>{renderTarget('summary', 'Professional Summary', cv.summary)}{cv.projects.map((item, index) => renderTarget(`project-${index}`, `Project: ${item.title || `Project ${index + 1}`}`, item.description))}{cv.experience.map((item, index) => renderTarget(`experience-${index}`, `Experience: ${item.jobTitle || `Entry ${index + 1}`}`, item.description))}</section>;
}
