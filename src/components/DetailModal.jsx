import {
  BookOpen,
  Calendar,
  Edit3,
  Lightbulb,
  PenTool,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { STATUS_OPTIONS, getCategoryMeta } from '../data/sampleData';

function CategoryIcon({ category }) {
  if (category === 'paper') return <BookOpen className="h-4 w-4" />;
  if (category === 'lecture') return <Lightbulb className="h-4 w-4" />;
  return <PenTool className="h-4 w-4" />;
}

export default function DetailModal({
  item,
  onClose,
  onEdit,
  onDelete,
  onToggleStar,
  onStatusChange,
}) {
  if (!item) return null;

  const category = getCategoryMeta(item.category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${category.badgeClass}`}
          >
            <CategoryIcon category={item.category} />
            {category.label}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleStar(item.id)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                item.starred
                  ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                  : 'text-slate-500 hover:bg-stone-100'
              }`}
            >
              <Star className={`h-4 w-4 ${item.starred ? 'fill-amber-400 text-amber-500' : ''}`} />
              {item.starred ? '즐겨찾기됨' : '즐겨찾기'}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 본문 */}
        <div className="overflow-y-auto px-6 py-6">
          <h2 className="font-serif-kr mb-2 text-2xl leading-snug font-bold text-slate-900">
            {item.title}
          </h2>

          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            {item.source && <span className="font-medium text-slate-600">{item.source}</span>}
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              최근 수정: {item.updatedAt}
            </span>
          </div>

          {/* 진행 상태 빠른 변경 */}
          <div className="mb-6 rounded-2xl bg-stone-50 p-4">
            <p className="mb-2.5 text-xs font-semibold text-slate-500">진행 상태 변경</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const active = item.status === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onStatusChange(item.id, opt.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 핵심 요약 */}
          <div className="mb-6">
            <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
              핵심 요약
            </h3>
            <p className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 text-sm leading-relaxed text-slate-700">
              {item.summary}
            </p>
          </div>

          {/* 상세 연구 노트 */}
          <div className="mb-6">
            <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
              상세 연구 메모 · 아이디어 전개
            </h3>
            <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4 text-sm leading-7 whitespace-pre-line text-slate-700">
              {item.notes || '아직 작성된 상세 메모가 없습니다. 수정 버튼을 눌러 내용을 추가해 보세요.'}
            </div>
          </div>

          {/* 키워드 태그 */}
          {item.tags.length > 0 && (
            <div>
              <h3 className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
                <Tag className="h-3.5 w-3.5" />
                키워드 태그
              </h3>
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 하단 액션 바 */}
        <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/70 px-6 py-4">
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
          >
            <Trash2 className="h-4 w-4" />
            삭제하기
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-stone-200/70"
            >
              닫기
            </button>
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Edit3 className="h-3.5 w-3.5" />
              내용 수정
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
