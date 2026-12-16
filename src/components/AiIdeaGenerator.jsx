import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Loader2,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { IDEA_STATUS_OPTIONS } from '../data/sampleData';
import {
  GENERATION_TYPES,
  generateResearchDraft,
  getSavedGeminiKey,
} from '../utils/geminiApi';

export default function AiIdeaGenerator({
  archives,
  hasApiKey,
  onOpenSettings,
  onSaveToFirestore,
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [topic, setTopic] = useState('');
  const [selectedArchiveId, setSelectedArchiveId] = useState('');
  const [generationType, setGenerationType] = useState('column');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // 생성 결과 편집용 미리보기 상태
  const [draftTitle, setDraftTitle] = useState('');
  const [draftStatus, setDraftStatus] = useState('drafting');
  const [draftContent, setDraftContent] = useState('');
  const [hasResult, setHasResult] = useState(false);

  const selectedArchive =
    archives.find((item) => item.id === selectedArchiveId) || null;

  const handleGenerate = async () => {
    setErrorMessage('');

    const apiKey = getSavedGeminiKey();
    if (!apiKey) {
      setErrorMessage('먼저 위쪽 [AI 설정]에서 Gemini API 키를 입력하고 저장해 주세요.');
      return;
    }

    if (!topic.trim() && !selectedArchive) {
      setErrorMessage(
        '주제/키워드를 입력하거나 참고할 기존 연구 자료를 하나 선택해 주세요.'
      );
      return;
    }

    setGenerating(true);
    try {
      const result = await generateResearchDraft({
        apiKey,
        topic,
        selectedArchive,
        generationType,
      });

      const typeMeta =
        GENERATION_TYPES.find((t) => t.id === generationType) || GENERATION_TYPES[0];

      setDraftTitle(result.title);
      setDraftStatus(typeMeta.defaultStatus);
      setDraftContent(result.content);
      setHasResult(true);
    } catch (error) {
      setErrorMessage(
        error.message || 'AI 초고 생성 중 오류가 발생했습니다. 다시 시도해 주세요.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!draftTitle.trim() || !draftContent.trim() || saving) return;
    setSaving(true);
    setErrorMessage('');
    try {
      await onSaveToFirestore({
        title: draftTitle.trim(),
        status: draftStatus,
        content: draftContent.trim(),
      });
      setTopic('');
      setSelectedArchiveId('');
      setDraftTitle('');
      setDraftContent('');
      setHasResult(false);
    } catch {
      setErrorMessage(
        'Firestore에 저장하지 못했습니다. 관리자 로그인 상태와 보안 규칙을 확인해 주세요.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mb-8 overflow-hidden rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/60 via-white to-amber-50/40 shadow-[0_4px_20px_rgba(79,70,229,0.06)]">
      {/* 패널 헤더 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100/80 px-6 py-4">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-serif-kr text-base font-bold text-slate-900">
              ✨ AI로 새 초고/아이디어 만들기
            </h3>
            <p className="text-xs text-slate-500">
              Gemini 3.5 Flash Lite · 내 연구 아카이브를 참고해 칼럼·강의안·후속 연구 초고를 자동 작성합니다
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              hasApiKey
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200 hover:bg-emerald-100'
                : 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 hover:bg-amber-100'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {hasApiKey ? 'AI 키 설정됨' : 'AI 설정 (API 키 입력)'}
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? 'AI 생성기 접기' : 'AI 생성기 펼치기'}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white hover:text-slate-700"
          >
            {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-5 p-6">
          {/* 1) 주제 입력 & 기존 연구 자료 선택 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                주제 또는 키워드
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: 초등 AI 융합교육 수업 설계 방안, 대학원 연구방법론 특강 기획"
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div>
              <label className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                기존 연구 아카이브 참고 (선택)
              </label>
              <select
                value={selectedArchiveId}
                onChange={(e) => setSelectedArchiveId(e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">선택 안 함 (입력한 주제로만 생성)</option>
                {archives.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 선택된 연구 자료 미리보기 */}
          {selectedArchive && (
            <div className="rounded-2xl border border-indigo-100 bg-white/90 px-4 py-3 text-xs text-slate-600">
              <p className="font-semibold text-indigo-700">
                참고 연결됨: {selectedArchive.title}
              </p>
              <p className="mt-1 line-clamp-2 text-slate-500">{selectedArchive.summary}</p>
              {Array.isArray(selectedArchive.tags) && selectedArchive.tags.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {selectedArchive.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2) 생성 유형 선택 버튼 */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              생성 유형 선택
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {GENERATION_TYPES.map((type) => {
                const active = generationType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setGenerationType(type.id)}
                    className={`rounded-2xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-600 text-white shadow-sm'
                        : 'border-stone-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                    }`}
                  >
                    <p className="text-xs font-bold leading-snug sm:text-sm">{type.label}</p>
                    <p
                      className={`mt-1 text-[11px] leading-relaxed ${
                        active ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {type.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3) 생성 실행 버튼 & 로딩 안내 */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {generating ? '초고 생성 중...' : 'AI 초고 생성하기'}
            </button>

            {generating && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-indigo-700 sm:text-sm">
                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                Gemini 3.5 Flash Lite가 초고를 작성하고 있습니다...
              </span>
            )}
          </div>

          {/* 친절한 한국어 오류 안내 박스 */}
          {errorMessage && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div className="flex-1">
                <p className="font-medium leading-relaxed">{errorMessage}</p>
                {errorMessage.includes('[AI 설정]') && (
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    AI 설정 열기
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 4) 생성된 결과 미리보기 편집창 & Firestore 저장 버튼 */}
          {hasResult && (
            <div className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                  <Sparkles className="h-4 w-4" />
                  AI 초고 미리보기 — 저장 전에 자유롭게 다듬어 보세요!
                </span>
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-slate-700 outline-none focus:border-indigo-400"
                >
                  {IDEA_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      상태: {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  제목
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  본문 내용
                </label>
                <textarea
                  rows={10}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/40 px-3.5 py-3 text-sm leading-7 text-slate-800 outline-none focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setHasResult(false)}
                  disabled={saving}
                  className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-500 transition-colors hover:bg-stone-100"
                >
                  초고 닫기
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !draftTitle.trim() || !draftContent.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60 sm:text-sm"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {saving ? 'Firestore에 저장 중...' : 'Firestore에 바로 저장하기'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
