import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Pencil, Sparkles, X } from 'lucide-react';
import type { AiSuggestionResult } from '../../types/cv';
import { Button } from '../ui/Button';

interface AiSuggestionBoxProps {
  suggestion: AiSuggestionResult;
  onAccept: (finalText: string) => void;
  onDismiss: () => void;
}

export function AiSuggestionBox({ suggestion, onAccept, onDismiss }: AiSuggestionBoxProps) {
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState(suggestion.suggestedText);

  useEffect(() => {
    setDraftText(suggestion.suggestedText);
    setEditing(false);
  }, [suggestion]);

  return (
    <div className="mt-3 rounded-[12px] border border-[#D9DBFF] bg-[#EDEDFC] p-3.5 text-sm dark:border-[#373A6B] dark:bg-[#1E1F3B]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#4F46E6] dark:text-[#A5B4FC]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>
            Suggestion from AI ({suggestion.provider}) &mdash; review every statement for accuracy
          </span>
        </div>
      </div>

      {suggestion.warnings.length > 0 && (
        <div className="mt-2 space-y-1 rounded-[8px] border border-[#A15C08]/30 bg-[#FFF3DF] px-2.5 py-2 text-xs text-[#A15C08] dark:border-amber-700/50 dark:bg-[#2E2211] dark:text-[#FCD34D]">
          {suggestion.warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* Original vs Suggested comparison */}
      <div className="mt-2.5 space-y-2">
        <div className="rounded-[8px] border border-[#D9DBFF]/80 bg-white/60 px-3 py-2 text-xs text-[#667085] dark:border-[#373A6B] dark:bg-[#11141B]/60 dark:text-[#9CA3AF]">
          <span className="font-semibold text-[#171A1F] dark:text-[#E5E7EB]">Original: </span>
          {suggestion.originalText}
        </div>

        {editing ? (
          <textarea
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={4}
            aria-label="Edit AI suggestion before accepting"
            className="w-full rounded-[8px] border border-[#4F46E6] bg-white px-3 py-2 text-xs leading-relaxed text-[#171A1F] focus:outline-none dark:border-[#635BFF] dark:bg-[#11141B] dark:text-[#F3F4F6]"
          />
        ) : (
          <div className="rounded-[8px] bg-white px-3 py-2.5 text-xs leading-relaxed text-[#171A1F] shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:bg-[#181B23] dark:text-[#F3F4F6]">
            <span className="font-semibold text-[#4F46E6] dark:text-[#A5B4FC]">Suggested: </span>
            {draftText}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="primary"
          onClick={() => onAccept(draftText.trim())}
          disabled={!draftText.trim()}
          icon={<Check className="h-3.5 w-3.5" />}
        >
          Accept
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setEditing((prev) => !prev)}
          icon={<Pencil className="h-3.5 w-3.5" />}
        >
          {editing ? 'Preview' : 'Edit'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onDismiss}
          icon={<X className="h-3.5 w-3.5" />}
        >
          Dismiss
        </Button>
      </div>
    </div>
  );
}
