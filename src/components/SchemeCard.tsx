import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark } from 'lucide-react';
import { useNivora } from '../context/NivoraContext.tsx';
import type { SchemeRecord } from '../types.ts';

interface SchemeCardProps {
  scheme: SchemeRecord;
}

export function SchemeCard({ scheme }: SchemeCardProps) {
  const { savedSlugs, toggleSave, getLocalizedScheme } = useNivora();
  const isSaved = savedSlugs.has(scheme.slug);
  const localized = getLocalizedScheme(scheme);

  const statesLabel = scheme.statesCovered?.includes('ALL')
    ? 'All India'
    : (scheme.statesCovered ?? []).slice(0, 2).join(', ');

  return (
    <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#E5C9D9] bg-[#FFF9FC] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B99ACB] hover:shadow-md hover:shadow-[#30213D]/6">
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A66F91]">
            <span className="font-medium">{scheme.governmentLevel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#30213D]/60">{statesLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#30213D]/60">{scheme.importantDates?.status}</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleSave(scheme.slug);
            }}
            aria-label={isSaved ? 'Remove from saved opportunities' : 'Save opportunity'}
            className={`shrink-0 rounded-lg p-1.5 transition-colors ${
              isSaved
                ? 'bg-[#E9DDF3] text-[#30213D]'
                : 'text-[#30213D]/45 hover:bg-[#F8E6EF] hover:text-[#30213D]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <Link to={`/schemes/${scheme.slug}`} className="block focus-visible:rounded">
          <h3 className="font-display text-lg font-semibold leading-snug text-[#30213D] transition-colors group-hover:text-[#5B3D70]">
            {localized.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs text-[#30213D]/55 line-clamp-1">{scheme.departmentName}</p>

        <p className="mt-3.5 text-sm leading-relaxed text-[#30213D]/78 line-clamp-3">
          {localized.summary}
        </p>

        {scheme.benefits && scheme.benefits.length > 0 && (
          <p className="mt-4 border-t border-[#E5C9D9]/70 pt-3.5 text-xs leading-relaxed text-[#30213D]/72 line-clamp-2">
            <span className="font-semibold text-[#30213D]">Key benefit: </span>
            {scheme.benefits[0]}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 pt-2 text-xs">
        <span className="truncate tabular-nums text-[#30213D]/55" title={`${scheme.sourceName} · Verified ${scheme.verificationDate}`}>
          {scheme.isDemoRecord ? 'Sample · ' : ''}
          {scheme.verificationDate}
        </span>
        <Link
          to={`/schemes/${scheme.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-[#30213D] hover:text-[#A66F91] transition-colors whitespace-nowrap shrink-0"
        >
          View details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
