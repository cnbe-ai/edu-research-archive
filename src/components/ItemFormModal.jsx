import { useState, useEffect } from 'react';
import { Link as LinkIcon, Save, X } from 'lucide-react';
import { IDEA_STATUS_OPTIONS } from '../data/sampleData';

const EMPTY_ARCHIVE = {
  title: '',
  summary: '',
  tagsInput: '',
  url: '',
};

const EMPTY_IDEA = {
  title: '',
  status: 'idea',
  content: '',
};

export default function ItemFormModal({
  isOpen,
  type,
  editingItem,
  saving,
  onClose,
  onSave,
}) {
  const isArchive = type === 'archive';
  const [archiveForm, setArchiveForm] = useState(EMPTY_ARCHIVE);
  const [ideaForm, setIdeaForm] = useState(EMPTY_IDEA);

  useEffect(() => {
    if (!isOpen) return;

    if (isArchive) {
      if (editingItem) {
        setArchiveForm({
          title: editingItem.title || '',
          summary: editingItem.summary || '',
          tagsInput: (editingItem.tags || []).join(', '),
          url: editingItem.url || '',
        });
      } else {
        setArchiveForm(EMPTY_ARCHIVE);
      }
    } else {
      if (editingItem) {
        setIdeaForm({
          title: editingItem.title || '',
          status: editingItem.status || 'idea',
          content: editingItem.content || '',
        });
      } else {
        setIdeaForm(EMPTY_IDEA);
      }
    }
  }, [isOpen, isArchive, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (saving) return;

    if (isArchive) {
      if (!archiveForm.title.trim() || !archiveForm.summary.trim()) return;
      const tags = archiveForm.tagsInput
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean);

      onSave({
        title: archiveForm.title.trim(),
        summary: archiveForm.summary.trim(),
        tags,
        url: archiveForm.url.trim(),
      });
    } else {
      if (!ideaForm.title.trim() || !ideaForm.content.trim()) return;
      onSave({
        title: ideaForm.title.trim(),
        status: ideaForm.status,
        content: ideaForm.content.trim(),
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <h2 className="font-serif-kr text-lg font-bold text-slate-900">
            {isArchive
              ? editingItem
                ? '연구 자료 수정'
                : '새 연구 자료 등록'
              : editingItem
                ? '콘텐츠 아이디어 수정'
                : '새 콘텐츠 아이디어 · 초고 작성'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 폼 본문 */}
        <form onSubmit={handleSubmit} className="overflow-y-auto px-6 py-5">
          {isArchive ? (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  연구 자료 제목 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 생성형 AI 시대의 비판적 사고와 교육철학적 성찰"
                  value={archiveForm.title}
                  onChange={(e) =>
                    setArchiveForm({ ...archiveForm, title: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  핵심 요약 및 연구 메모 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="논문의 핵심 논점, 시사점, 후속 연구 아이디어 등을 정리해 보세요."
                  value={archiveForm.summary}
                  onChange={(e) =>
                    setArchiveForm({ ...archiveForm, summary: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  키워드 태그 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  placeholder="예: AI교육, 교육철학, 형성평가"
                  value={archiveForm.tagsInput}
                  onChange={(e) =>
                    setArchiveForm({ ...archiveForm, tagsInput: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <LinkIcon className="h-3.5 w-3.5 text-indigo-500" />
                  외부 링크 URL (선택)
                </label>
                <input
                  type="url"
                  placeholder="https://drive.google.com/... 또는 학술지/Notion 주소"
                  value={archiveForm.url}
                  onChange={(e) =>
                    setArchiveForm({ ...archiveForm, url: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
                <p className="mt-1.5 text-[11px] text-slate-400">
                  파일은 직접 업로드하지 않고 Google Drive, 학술지 원문, Notion 공유 링크를 입력해 주세요.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  아이디어 · 콘텐츠 제목 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 예비교사를 위한 하브루타 + AI 피드백 워크숍"
                  value={ideaForm.title}
                  onChange={(e) => setIdeaForm({ ...ideaForm, title: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  진행 상태
                </label>
                <select
                  value={ideaForm.status}
                  onChange={(e) => setIdeaForm({ ...ideaForm, status: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                >
                  {IDEA_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  본문 내용 · 초고 작성 <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={7}
                  placeholder="강의안 흐름, 칼럼 목차, 유튜브 대본 초고 등을 자유롭게 작성하세요."
                  value={ideaForm.content}
                  onChange={(e) => setIdeaForm({ ...ideaForm, content: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>
          )}

          {/* 하단 버튼 */}
          <div className="mt-6 flex items-center justify-end gap-2 border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-stone-100 disabled:opacity-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? '클라우드에 저장 중...' : editingItem ? '수정 저장' : '클라우드에 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
