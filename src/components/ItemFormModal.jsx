import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { CATEGORIES, STATUS_OPTIONS } from '../data/sampleData';

const EMPTY_FORM = {
  category: 'paper',
  title: '',
  source: '',
  status: 'idea',
  summary: '',
  notes: '',
  tagsInput: '',
};

export default function ItemFormModal({ isOpen, editingItem, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingItem) {
      setForm({
        category: editingItem.category,
        title: editingItem.title,
        source: editingItem.source || '',
        status: editingItem.status,
        summary: editingItem.summary,
        notes: editingItem.notes || '',
        tagsInput: (editingItem.tags || []).join(', '),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingItem, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;

    const parsedTags = form.tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const today = new Date().toISOString().slice(0, 10);

    onSave({
      id: editingItem ? editingItem.id : `item-${Date.now()}`,
      category: form.category,
      title: form.title.trim(),
      source: form.source.trim(),
      status: form.status,
      starred: editingItem ? editingItem.starred : false,
      updatedAt: today,
      summary: form.summary.trim(),
      notes: form.notes.trim(),
      tags: parsedTags,
    });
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
            {editingItem ? '아카이브 항목 수정' : '새 연구 자료 · 아이디어 추가'}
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
          <div className="space-y-4">
            {/* 카테고리 & 상태 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  카테고리
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  진행 상태
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 제목 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                제목 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="예: AI 시대 예비교사 수업 설계 역량 연구"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* 출처 / 채널 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                출처 · 강의명 · 발행 채널
              </label>
              <input
                type="text"
                placeholder="예: 교육학연구 2026 / 학부 전공강의 / 브런치 연재"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* 핵심 요약 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                한눈에 보는 핵심 요약 <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={2}
                placeholder="카드 목록에 표시될 1~2줄 핵심 요약을 적어주세요."
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* 상세 연구 노트 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                상세 연구 메모 · 아이디어 전개
              </label>
              <textarea
                rows={5}
                placeholder="주요 인용구, 수업 진행 순서, 후속 연구 질문 등을 자유롭게 기록하세요."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* 키워드 태그 */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                키워드 태그 (쉼표로 구분)
              </label>
              <input
                type="text"
                placeholder="예: AI교육, 교수설계, 형성평가"
                value={form.tagsInput}
                onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* 하단 버튼 */}
          <div className="mt-6 flex items-center justify-end gap-2 border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-stone-100"
            >
              취소
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
            >
              <Save className="h-4 w-4" />
              {editingItem ? '수정 저장' : '아카이브에 저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
