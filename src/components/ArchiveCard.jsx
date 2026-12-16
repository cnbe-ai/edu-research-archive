import {
  BookOpen,
  Calendar,
  Edit3,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { formatFirestoreDate, normalizeExternalUrl } from '../data/sampleData';

export default function ArchiveCard({
  item,
  isAdmin,
  onSelect,
  onEdit,
  onDelete,
  onTagClick,
}) {
  const safeUrl = normalizeExternalUrl(item.url);

  return (
    <article
      onClick={() => onSelect(item)}
      className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)]"
    >
      <div>
        {/* 상단 배지 & 관리자 액션 */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200/80">
            <BookOpen className="h-3.5 w-3.5" />
            연구 자료
          </span>

          {isAdmin && (
            <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(item);
                }}
                aria-label="연구 자료 수정"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item);
                }}
                aria-label="연구 자료 삭제"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* 제목 */}
        <h3 className="font-serif-kr mb-2 line-clamp-2 text-[1.06rem] leading-snug font-bold text-slate-900 transition-colors group-hover:text-indigo-700">
          {item.title}
        </h3>

        {/* 요약 */}
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {item.summary}
        </p>
      </div>

      {/* 하단 태그 & 링크 / 작성일 */}
      <div className="space-y-3 border-t border-stone-100 pt-3.5">
        {Array.isArray(item.tags) && item.tags.length > 0 && (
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

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {formatFirestoreDate(item.createdAt)}
          </span>

          {safeUrl ? (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
            >
              외부 자료 열기
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <span className="text-slate-300">링크 없음</span>
          )}
        </div>
      </div>
    </article>
  );
}
