import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  getSavedGeminiKey,
  removeGeminiKey,
  saveGeminiKey,
} from '../utils/geminiApi';

export default function AiSettingsPanel({ isOpen, onClose, onKeyChange }) {
  const [inputKey, setInputKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [hasSavedKey, setHasSavedKey] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const saved = getSavedGeminiKey();
    setInputKey(saved);
    setHasSavedKey(Boolean(saved));
    setShowKey(false);
    setFeedback('');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = inputKey.trim();
    if (!trimmed) {
      setFeedback('API 키를 먼저 입력해 주세요.');
      return;
    }
    saveGeminiKey(trimmed);
    setInputKey(trimmed);
    setHasSavedKey(true);
    setFeedback('저장 완료! 이제 AI 초고 생성기를 바로 사용하실 수 있습니다.');
    onKeyChange(true);
  };

  const handleDelete = () => {
    removeGeminiKey();
    setInputKey('');
    setHasSavedKey(false);
    setFeedback('브라우저에 저장된 API 키가 삭제되었습니다.');
    onKeyChange(false);
  };

  return (
    <section className="mb-6 rounded-3xl border border-indigo-200 bg-white p-6 shadow-[0_6px_24px_rgba(79,70,229,0.08)]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif-kr text-base font-bold text-slate-900">
                AI 설정 (Gemini API 키)
              </h3>
              {hasSavedKey && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  저장 완료
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              관리자 전용 설정 · 사용 모델: <code className="font-semibold text-indigo-600">gemini-3.5-flash-lite</code>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="AI 설정 닫기"
          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* 3줄 초간단 Google AI Studio 발급 안내 */}
      <div className="mb-5 rounded-2xl border border-stone-200/80 bg-[#FAF9F6] p-4 text-xs leading-6 text-slate-700">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-bold text-slate-800">Google AI Studio 무료 API 키 발급 3단계</span>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
          >
            aistudio.google.com 열기
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <ol className="list-decimal space-y-0.5 pl-4">
          <li>Google AI Studio(aistudio.google.com)에 접속해 본인 Google 계정으로 로그인합니다.</li>
          <li>왼쪽 메뉴에서 <strong>Get API key</strong> → <strong>Create API key</strong> 버튼을 클릭합니다.</li>
          <li>생성된 키를 복사해 아래 입력창에 붙여넣고 <strong>[브라우저에 저장]</strong> 버튼을 누릅니다.</li>
        </ol>
      </div>

      {/* API 키 입력 폼 */}
      <form onSubmit={handleSave} className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <input
              type={showKey ? 'text' : 'password'}
              value={inputKey}
              onChange={(e) => {
                setInputKey(e.target.value);
                setFeedback('');
              }}
              placeholder="Gemini API 키를 붙여넣어 주세요 (AIza...)"
              autoComplete="off"
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pr-11 pl-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              aria-label={showKey ? 'API 키 숨기기' : 'API 키 보기'}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-stone-100 hover:text-slate-700"
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 sm:flex-none sm:text-sm"
            >
              브라우저에 저장
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={!hasSavedKey && !inputKey}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
            >
              <Trash2 className="h-4 w-4" />
              키 삭제
            </button>
          </div>
        </div>

        {feedback && (
          <p className="text-xs font-semibold text-emerald-700">{feedback}</p>
        )}

        {/* 안심 안내 문구 */}
        <p className="flex items-center gap-1.5 pt-1 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          이 API 키는 내 컴퓨터 브라우저에만 안전하게 저장되며, 외부 서버나 GitHub에는 전송되지 않습니다.
        </p>
      </form>
    </section>
  );
}
