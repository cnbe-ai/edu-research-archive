import { BookOpen, Calendar, Lightbulb, PenTool, Star, ArrowUpRight } from 'lucide-react';
import { getCategoryMeta, getStatusMeta } from '../data/sampleData';

function CategoryIcon({ category }) {
  if (category === 'paper') return <BookOpen className="h-3.5 w-3.5" />;
  if (category === 'lecture') return <Lightbulb className="h-3.5 w-3.5" />;
  return <PenTool className="h-3.5 w-3.5" />;
}

export default function ArchiveCard({ item, onSelect, onToggleStar, onTagClick }) {
  const category = getCategoryMeta(item.category);
  const status = getStatusMeta(item.status);

  return (
    <article
      onClick={() => onSelect(item)}
      className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)]"
    >
      <div>
        {/* 상단 카테고리 배지 & 즐겨찾기 버튼 */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${category.badgeClass}`}
          >
            <CategoryIcon category={item.category} />
            {category.label}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStar(item.id);
            }}
            aria-label={item.starred ? '즐겨찾기 해제' : '즐겨찾기 추가'}
            className={`rounded-full p-1.5 transition-colors ${
              item.starred
                ? 'bg-amber-50 text-amber-500 hover:bg-amber-100'
                : 'text-slate-300 hover:bg-stone-100 hover:text-amber-400'
            }`}
          >
            <Star className={`h-4 w-4 ${item.starred ? 'fill-amber-400' : ''}`} />
          </button>
        </div>

        {/* 제목 */}
        <h3 className="font-serif-kr mb-2 line-clamp-2 text-[1.06rem] leading-snug font-bold text-slate-900 transition-colors group-hover:text-indigo-700">
          {item.title}
        </h3>

        {/* 출처 / 채널 */}
        {item.source && (
          <p className="mb-3 truncate text-xs font-medium text-slate-500">{item.source}</p>
        )}

        {/* 핵심 요약 */}
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-600">{item.summary}</p>
      </div>

      {/* 하단 태그 & 메타 정보 */}
      <div className="space-y-3 border-t border-stone-100 pt-3.5">
        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.slice(0, 4).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onTagClick(tag);
                }}
                className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs">
          <span className={`rounded-md px-2 py-0.5 font-medium ${status.className}`}>
            {status.label}
          </span>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {item.updatedAt}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500" />
          </div>
        </div>
      </div>
    </article>
  );
}
