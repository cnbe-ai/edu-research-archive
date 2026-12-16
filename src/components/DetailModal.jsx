import {
  BookOpen,
  Calendar,
  Edit3,
  ExternalLink,
  PenTool,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  IDEA_STATUS_OPTIONS,
  formatFirestoreDate,
  getIdeaStatusMeta,
  normalizeExternalUrl,
} from '../data/sampleData';

export default function DetailModal({
  type,
  item,
  isAdmin,
  onClose,
  onEdit,
  onDelete,
  onIdeaStatusChange,
}) {
  if (!item) return null;

  const isArchive = type === 'archive';
  const safeUrl = isArchive ? normalizeExternalUrl(item.url) : '';
  const ideaStatus = !isArchive ? getIdeaStatusMeta(item.status) : null;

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
          {isArchive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
              <BookOpen className="h-3.5 w-3.5" />
              연구 자료 아카이브
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${ideaStatus.badgeClass}`}
            >
              <PenTool className="h-3.5 w-3.5" />
              {ideaStatus.label}
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 본문 */}
        <div className="overflow-y-auto px-6 py-6">
          <h2 className="font-serif-kr mb-2 text-2xl leading-snug font-bold text-slate-900">
            {item.title}
          </h2>

          <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            작성일: {formatFirestoreDate(item.createdAt)}
          </div>

          {isArchive ? (
            <>
              {/* 연구 요약 */}
              <div className="mb-6">
                <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                  연구 자료 요약
                </h3>
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 text-sm leading-7 whitespace-pre-line text-slate-700">
                  {item.summary}
                </div>
              </div>

              {/* 외부 링크 */}
              <div className="mb-6">
                <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                  외부 자료 링크
                </h3>
                {safeUrl ? (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-50"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" />
                    <span className="truncate">{safeUrl}</span>
                  </a>
                ) : (
                  <p className="text-sm text-slate-400">등록된 외부 링크가 없습니다.</p>
                )}
              </div>

              {/* 태그 */}
              {Array.isArray(item.tags) && item.tags.length > 0 && (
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
            </>
          ) : (
            <>
              {/* 관리자 전용 상태 빠른 변경 */}
              {isAdmin && (
                <div className="mb-6 rounded-2xl bg-stone-50 p-4">
                  <p className="mb-2.5 text-xs font-semibold text-slate-500">
                    진행 상태 바로 변경 (관리자 전용)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {IDEA_STATUS_OPTIONS.map((opt) => {
                      const active = item.status === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onIdeaStatusChange(item.id, opt.id)}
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
              )}

              {/* 아이디어 본문 */}
              <div>
                <h3 className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                  콘텐츠 초고 · 아이디어 본문
                </h3>
                <div className="rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-5 text-sm leading-7 whitespace-pre-line text-slate-700">
                  {item.content}
                </div>
              </div>
            </>
          )}
        </div>

        {/* 하단 액션 바 */}
        <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50/70 px-6 py-4">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onDelete(item)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              삭제하기
            </button>
          ) : (
            <span className="text-xs text-slate-400">읽기 전용 화면입니다.</span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-stone-200/70"
            >
              닫기
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                <Edit3 className="h-3.5 w-3.5" />
                내용 수정
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
