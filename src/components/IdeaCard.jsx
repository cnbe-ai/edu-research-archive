import { Calendar, Edit3, PenTool, Trash2, ArrowUpRight } from 'lucide-react';
import { formatFirestoreDate, getIdeaStatusMeta } from '../data/sampleData';

export default function IdeaCard({ item, isAdmin, onSelect, onEdit, onDelete }) {
  const status = getIdeaStatusMeta(item.status);

  return (
    <article
      onClick={() => onSelect(item)}
      className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-[0_12px_30px_rgba(15,23,42,0.07)]"
    >
      <div>
        {/* 상단 상태 배지 & 관리자 액션 */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${status.badgeClass}`}
          >
            <PenTool className="h-3.5 w-3.5" />
            {status.label}
          </span>

          {isAdmin && (
            <div className="flex items-center gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(item);
                }}
                aria-label="아이디어 수정"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-amber-50 hover:text-amber-700"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item);
                }}
                aria-label="아이디어 삭제"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* 제목 */}
        <h3 className="font-serif-kr mb-2 line-clamp-2 text-[1.06rem] leading-snug font-bold text-slate-900 transition-colors group-hover:text-amber-700">
          {item.title}
        </h3>

        {/* 본문 미리보기 */}
        <p className="mb-4 line-clamp-4 text-sm leading-relaxed whitespace-pre-line text-slate-600">
          {item.content}
        </p>
      </div>

      {/* 하단 작성일 */}
      <div className="flex items-center justify-between border-t border-stone-100 pt-3.5 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" />
          {formatFirestoreDate(item.createdAt)}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-slate-500 transition-colors group-hover:text-amber-700">
          초고 자세히 보기
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </article>
  );
}
