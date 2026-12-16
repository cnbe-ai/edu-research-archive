import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  Cloud,
  Database,
  KeyRound,
  LogIn,
  LogOut,
  PenTool,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { auth, db, googleProvider, isAdminUser } from './firebase';
import {
  IDEA_STATUS_OPTIONS,
  SAMPLE_ARCHIVES,
  SAMPLE_IDEAS,
  getTimestampMillis,
} from './data/sampleData';
import ArchiveCard from './components/ArchiveCard';
import IdeaCard from './components/IdeaCard';
import DetailModal from './components/DetailModal';
import ItemFormModal from './components/ItemFormModal';
import AiSettingsPanel from './components/AiSettingsPanel';
import AiIdeaGenerator from './components/AiIdeaGenerator';
import { getSavedGeminiKey } from './utils/geminiApi';

export default function App() {
  // 인증 상태
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Firestore 실시간 데이터
  const [archives, setArchives] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  // UI 탭 & 필터
  const [activeTab, setActiveTab] = useState('archives'); // 'archives' | 'ideas'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [ideaStatusFilter, setIdeaStatusFilter] = useState('all');

  // 모달 & 저장 상태
  const [detailModal, setDetailModal] = useState({ type: null, id: null });
  const [formModal, setFormModal] = useState({
    isOpen: false,
    type: 'archive',
    editingItem: null,
  });
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 관리자 전용 AI API 키 설정 상태 (localStorage 기반)
  const [isAiSettingsOpen, setIsAiSettingsOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(() => Boolean(getSavedGeminiKey()));

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    if (!isAdmin) {
      setIsAiSettingsOpen(false);
    } else {
      setHasApiKey(Boolean(getSavedGeminiKey()));
    }
  }, [isAdmin]);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  // 1) Firebase Auth 상태 감시
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2) Firestore 실시간 구독 (archives & ideas)
  useEffect(() => {
    let archivesLoaded = false;
    let ideasLoaded = false;

    const markLoaded = () => {
      if (archivesLoaded && ideasLoaded) {
        setDataLoading(false);
      }
    };

    const unsubArchives = onSnapshot(
      collection(db, 'archives'),
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
        setArchives(list);
        setDbError('');
        archivesLoaded = true;
        markLoaded();
      },
      (error) => {
        console.error('archives 구독 오류:', error);
        setDbError(
          'Firestore 데이터를 불러오는 중 오류가 발생했습니다. Firebase 콘솔의 Firestore 보안 규칙을 확인해 주세요.'
        );
        archivesLoaded = true;
        markLoaded();
      }
    );

    const unsubIdeas = onSnapshot(
      collection(db, 'ideas'),
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
        setIdeas(list);
        setDbError('');
        ideasLoaded = true;
        markLoaded();
      },
      (error) => {
        console.error('ideas 구독 오류:', error);
        setDbError(
          'Firestore 데이터를 불러오는 중 오류가 발생했습니다. Firebase 콘솔의 Firestore 보안 규칙을 확인해 주세요.'
        );
        ideasLoaded = true;
        markLoaded();
      }
    );

    return () => {
      unsubArchives();
      unsubIdeas();
    };
  }, []);

  // Google 로그인
  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (isAdminUser(result.user)) {
        showToast('관리자 계정으로 로그인되었습니다. 이제 글을 작성·수정할 수 있어요!');
      } else {
        showToast('로그인되었습니다. 현재 계정은 방문자(읽기 전용) 모드입니다.');
      }
    } catch (error) {
      console.error('Google 로그인 오류:', error);
      if (error.code === 'auth/popup-closed-by-user') {
        setAuthError('로그인 창이 닫혔습니다. 다시 시도해 주세요.');
      } else if (error.code === 'auth/unauthorized-domain') {
        setAuthError(
          '승인되지 않은 도메인입니다. Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 현재 사이트 주소를 추가해 주세요.'
        );
      } else {
        setAuthError('Google 로그인 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
      }
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    setAuthError('');
    try {
      await signOut(auth);
      showToast('로그아웃되었습니다.');
    } catch (error) {
      console.error('로그아웃 오류:', error);
      setAuthError('로그아웃 중 문제가 발생했습니다.');
    }
  };

  // 초기 샘플 데이터 Firestore에 한 번에 채우기 (관리자 전용)
  const handleSeedSampleData = async () => {
    if (!isAdmin || seeding) return;
    setSeeding(true);
    setDbError('');
    try {
      const batch = writeBatch(db);

      if (archives.length === 0) {
        SAMPLE_ARCHIVES.forEach((sample) => {
          const ref = doc(collection(db, 'archives'));
          batch.set(ref, {
            ...sample,
            createdAt: serverTimestamp(),
          });
        });
      }

      if (ideas.length === 0) {
        SAMPLE_IDEAS.forEach((sample) => {
          const ref = doc(collection(db, 'ideas'));
          batch.set(ref, {
            ...sample,
            createdAt: serverTimestamp(),
          });
        });
      }

      await batch.commit();
      showToast('기본 샘플 데이터가 Firestore 클라우드에 저장되었습니다!');
    } catch (error) {
      console.error('샘플 데이터 저장 오류:', error);
      setDbError(
        '샘플 데이터를 저장하지 못했습니다. Firestore 보안 규칙에서 관리자 이메일 쓰기 권한이 허용되어 있는지 확인해 주세요.'
      );
    } finally {
      setSeeding(false);
    }
  };

  // 등록 & 수정 저장
  const handleSaveItem = async (payload) => {
    if (!isAdmin) return;
    setSaving(true);
    setDbError('');

    const collectionName = formModal.type === 'archive' ? 'archives' : 'ideas';
    try {
      if (formModal.editingItem) {
        await updateDoc(doc(db, collectionName, formModal.editingItem.id), payload);
        showToast('수정한 내용이 클라우드에 실시간 반영되었습니다.');
      } else {
        await addDoc(collection(db, collectionName), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showToast('새 항목이 클라우드에 등록되었습니다.');
      }
      setFormModal({ isOpen: false, type: formModal.type, editingItem: null });
    } catch (error) {
      console.error('저장 오류:', error);
      setDbError(
        '저장 권한이 없거나 네트워크 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.'
      );
    } finally {
      setSaving(false);
    }
  };

  // 삭제
  const handleDeleteItem = async (type, item) => {
    if (!isAdmin) return;
    const confirmed = window.confirm(`"${item.title}" 항목을 정말 삭제할까요?`);
    if (!confirmed) return;

    const collectionName = type === 'archive' ? 'archives' : 'ideas';
    try {
      await deleteDoc(doc(db, collectionName, item.id));
      if (detailModal.id === item.id) {
        setDetailModal({ type: null, id: null });
      }
      showToast('항목이 삭제되었습니다.');
    } catch (error) {
      console.error('삭제 오류:', error);
      setDbError('삭제 중 오류가 발생했습니다. 관리자 권한 및 보안 규칙을 확인해 주세요.');
    }
  };

  // 아이디어 상태 즉시 변경 (관리자 전용)
  const handleIdeaStatusChange = async (id, newStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'ideas', id), { status: newStatus });
      showToast('진행 상태가 변경되었습니다.');
    } catch (error) {
      console.error('상태 변경 오류:', error);
      setDbError('진행 상태를 변경하지 못했습니다.');
    }
  };

  // AI 생성 초고를 Firestore ideas 컬렉션에 바로 저장 (관리자 전용)
  const handleSaveAiGeneratedIdea = async (payload) => {
    if (!isAdmin) return;
    await addDoc(collection(db, 'ideas'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    showToast('AI가 작성한 초고가 Firestore에 바로 저장되었습니다!');
  };

  // 인기 태그 목록 (연구 자료 기준)
  const popularTags = useMemo(() => {
    const counts = {};
    archives.forEach((item) => {
      (item.tags || []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [archives]);

  // 필터링된 연구 자료
  const filteredArchives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return archives.filter((item) => {
      if (selectedTag && !(item.tags || []).includes(selectedTag)) return false;
      if (q) {
        const text = [item.title, item.summary, item.url, ...(item.tags || [])]
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [archives, searchQuery, selectedTag]);

  // 필터링된 콘텐츠 아이디어
  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((item) => {
      if (ideaStatusFilter !== 'all' && item.status !== ideaStatusFilter) return false;
      if (q) {
        const text = [item.title, item.content].join(' ').toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [ideas, searchQuery, ideaStatusFilter]);

  // 현재 상세 모달에 표시할 최신 객체
  const activeDetailItem = useMemo(() => {
    if (!detailModal.id) return null;
    if (detailModal.type === 'archive') {
      return archives.find((a) => a.id === detailModal.id) || null;
    }
    return ideas.find((i) => i.id === detailModal.id) || null;
  }, [detailModal, archives, ideas]);

  const isDatabaseEmpty = !dataLoading && archives.length === 0 && ideas.length === 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* 상단 네비게이션 바 */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <BookMarked className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif-kr text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                EduArchive
              </h1>
              <p className="text-xs text-slate-500">
                나만의 교육학 연구 아카이브 &amp; 콘텐츠 아이디어
              </p>
            </div>
          </div>

          {/* 우측 Google 로그인 / 관리자 인증 영역 */}
          <div className="flex items-center gap-2.5">
            {authLoading ? (
              <span className="rounded-xl bg-stone-100 px-3 py-2 text-xs text-slate-500">
                인증 확인 중...
              </span>
            ) : user ? (
              <>
                {isAdmin ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsAiSettingsOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                        isAiSettingsOpen
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>AI 설정 (API 키)</span>
                      {hasApiKey && (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isAiSettingsOpen ? 'bg-emerald-300' : 'bg-emerald-500'
                          }`}
                          title="API 키 저장됨"
                        />
                      )}
                    </button>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      관리자 인증됨
                    </span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-stone-200">
                    <User className="h-3.5 w-3.5" />
                    방문자 모드
                  </span>
                )}

                <span className="hidden text-xs text-slate-500 md:inline">
                  {user.email}
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-stone-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  로그아웃
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm transition-all hover:border-indigo-300 hover:bg-indigo-50/50 sm:text-sm"
              >
                <LogIn className="h-4 w-4 text-indigo-600" />
                Google 로그인
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* 토스트 알림 */}
        {toastMessage && (
          <div className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-sm">
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage('')}
              className="rounded-lg p-1 text-emerald-600 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* 일반 구글 계정 로그인 시 부드러운 권한 안내 배너 */}
        {user && !isAdmin && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">방문자(읽기 전용) 권한으로 접속 중입니다</p>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
                현재 로그인한 계정(<strong>{user.email}</strong>)에는 편집 권한이 없습니다.
                공개된 연구 자료와 콘텐츠 아이디어를 자유롭게 열람하실 수 있으며, 작성·수정·삭제는
                지정된 관리자 계정으로 로그인해야 가능합니다.
              </p>
            </div>
          </div>
        )}

        {/* 인증 또는 DB 오류 안내 */}
        {(authError || dbError) && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <p className="leading-relaxed">{authError || dbError}</p>
          </div>
        )}

        {/* 관리자 전용 Gemini API 키 설정 패널 */}
        {isAdmin && (
          <AiSettingsPanel
            isOpen={isAiSettingsOpen}
            onClose={() => setIsAiSettingsOpen(false)}
            onKeyChange={(saved) => setHasApiKey(saved)}
          />
        )}

        {/* 인트로 배너 & 실시간 컬렉션 요약 */}
        <section className="mb-8 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-7">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Research &amp; Content Workspace
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  <Cloud className="h-3.5 w-3.5" />
                  Cloud Firestore 실시간 동기화
                </span>
              </div>
              <h2 className="font-serif-kr text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                읽은 논문과 떠오른 수업 영감을 클라우드에
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                연구 자료와 콘텐츠 초고를 언제 어디서나 기록하고 공유하는 나만의 교육학 아카이브입니다.
              </p>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFormModal({
                      isOpen: true,
                      type: activeTab === 'archives' ? 'archive' : 'idea',
                      editingItem: null,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-600 sm:text-sm"
                >
                  <Plus className="h-4 w-4" />
                  {activeTab === 'archives' ? '새 연구 자료 등록' : '새 콘텐츠 아이디어 작성'}
                </button>
              </div>
            )}
          </div>

          {/* 2개 컬렉션 전환 통계 카드 */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('archives');
                setSearchQuery('');
              }}
              className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all ${
                activeTab === 'archives'
                  ? 'border-indigo-500 bg-indigo-50/70 shadow-sm'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-indigo-200'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-indigo-700">archives 컬렉션</p>
                <p className="mt-1 text-lg font-bold text-slate-900">연구 자료 아카이브</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  논문 요약, 키워드 태그, Google Drive · 학술지 외부 링크
                </p>
              </div>
              <div className="text-right">
                <BookOpen className="ml-auto h-5 w-5 text-indigo-500" />
                <p className="mt-1 text-2xl font-bold text-slate-900">{archives.length}</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('ideas');
                setSearchQuery('');
                setSelectedTag('');
              }}
              className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all ${
                activeTab === 'ideas'
                  ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-amber-300'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-amber-700">ideas 컬렉션</p>
                <p className="mt-1 text-lg font-bold text-slate-900">콘텐츠 초고 &amp; 아이디어</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  강의 워크숍 기획, 칼럼·유튜브 초고 및 진행 상태 관리
                </p>
              </div>
              <div className="text-right">
                <PenTool className="ml-auto h-5 w-5 text-amber-600" />
                <p className="mt-1 text-2xl font-bold text-slate-900">{ideas.length}</p>
              </div>
            </button>
          </div>
        </section>

        {/* 최초 접속 시 Firestore 데이터가 0개일 때 — 관리자용 초기 샘플 데이터 채우기 배너 */}
        {isDatabaseEmpty && isAdmin && (
          <section className="mb-8 flex flex-col items-center justify-between gap-4 rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-amber-50 p-6 text-center sm:flex-row sm:text-left">
            <div className="flex items-start gap-3">
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white sm:flex">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  아직 Firestore 클라우드가 비어 있습니다!
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  버튼을 한 번만 누르면 교육학 연구 자료 4개와 콘텐츠 아이디어 4개가 Firestore에
                  자동으로 저장됩니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={seeding}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {seeding ? '샘플 저장 중...' : '초기 샘플 데이터 불러오기'}
            </button>
          </section>
        )}

        {/* 검색 & 필터 영역 */}
        <section className="mb-6 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('archives');
                  setSearchQuery('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  activeTab === 'archives'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                연구 자료 ({archives.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('ideas');
                  setSearchQuery('');
                  setSelectedTag('');
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  activeTab === 'ideas'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-100'
                }`}
              >
                <PenTool className="h-4 w-4" />
                콘텐츠 아이디어 ({ideas.length})
              </button>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    activeTab === 'archives'
                      ? '연구 제목, 요약, 태그 검색...'
                      : '아이디어 제목, 본문 검색...'
                  }
                  className="w-full rounded-xl border border-stone-200 bg-white py-2 pr-9 pl-10 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {activeTab === 'ideas' && (
                <select
                  value={ideaStatusFilter}
                  onChange={(e) => setIdeaStatusFilter(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="all">모든 진행 상태</option>
                  {IDEA_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* 연구 자료 태그 필터 */}
          {activeTab === 'archives' && popularTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">주요 태그:</span>
              {popularTags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(active ? '' : tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag('')}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <X className="h-3.5 w-3.5" />
                  태그 해제
                </button>
              )}
            </div>
          )}
        </section>

        {/* 콘텐츠 초고 & 아이디어 탭 전용: 관리자 AI 생성기 */}
        {activeTab === 'ideas' && isAdmin && (
          <AiIdeaGenerator
            archives={archives}
            hasApiKey={hasApiKey}
            onOpenSettings={() => setIsAiSettingsOpen(true)}
            onSaveToFirestore={handleSaveAiGeneratedIdea}
          />
        )}

        {/* 데이터 로딩 및 목록 렌더링 */}
        {dataLoading ? (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 animate-pulse rounded-2xl border border-stone-200 bg-white p-5"
              >
                <div className="mb-4 h-5 w-24 rounded-full bg-stone-200" />
                <div className="mb-2 h-5 w-3/4 rounded bg-stone-200" />
                <div className="mb-2 h-4 w-full rounded bg-stone-100" />
                <div className="h-4 w-2/3 rounded bg-stone-100" />
              </div>
            ))}
          </section>
        ) : activeTab === 'archives' ? (
          filteredArchives.length > 0 ? (
            <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredArchives.map((item) => (
                <ArchiveCard
                  key={item.id}
                  item={item}
                  isAdmin={isAdmin}
                  onSelect={(clicked) =>
                    setDetailModal({ type: 'archive', id: clicked.id })
                  }
                  onEdit={(target) =>
                    setFormModal({ isOpen: true, type: 'archive', editingItem: target })
                  }
                  onDelete={(target) => handleDeleteItem('archive', target)}
                  onTagClick={(tag) => setSelectedTag((prev) => (prev === tag ? '' : tag))}
                />
              ))}
            </section>
          ) : (
            <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                {archives.length === 0
                  ? '아직 등록된 연구 자료가 없습니다'
                  : '검색 조건에 맞는 연구 자료가 없습니다'}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {isAdmin
                  ? '새 연구 자료를 직접 등록하거나 초기 샘플 데이터를 불러와 보세요.'
                  : '관리자가 연구 자료를 등록하면 이곳에 실시간으로 표시됩니다.'}
              </p>
              {isAdmin && (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {archives.length === 0 && (
                    <button
                      type="button"
                      onClick={handleSeedSampleData}
                      disabled={seeding}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Sparkles className="h-4 w-4" />
                      초기 샘플 데이터 불러오기
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setFormModal({ isOpen: true, type: 'archive', editingItem: null })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                  >
                    <Plus className="h-4 w-4" />
                    새 연구 자료 등록
                  </button>
                </div>
              )}
            </section>
          )
        ) : filteredIdeas.length > 0 ? (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredIdeas.map((item) => (
              <IdeaCard
                key={item.id}
                item={item}
                isAdmin={isAdmin}
                onSelect={(clicked) =>
                  setDetailModal({ type: 'idea', id: clicked.id })
                }
                onEdit={(target) =>
                  setFormModal({ isOpen: true, type: 'idea', editingItem: target })
                }
                onDelete={(target) => handleDeleteItem('idea', target)}
              />
            ))}
          </section>
        ) : (
          <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <PenTool className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              {ideas.length === 0
                ? '아직 등록된 콘텐츠 아이디어가 없습니다'
                : '검색 조건에 맞는 콘텐츠 아이디어가 없습니다'}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {isAdmin
                ? '새로운 강의·칼럼 아이디어를 작성하거나 초기 샘플 데이터를 불러와 보세요.'
                : '관리자가 아이디어를 등록하면 이곳에 실시간으로 표시됩니다.'}
            </p>
            {isAdmin && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {ideas.length === 0 && (
                  <button
                    type="button"
                    onClick={handleSeedSampleData}
                    disabled={seeding}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    <Sparkles className="h-4 w-4" />
                    초기 샘플 데이터 불러오기
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setFormModal({ isOpen: true, type: 'idea', editingItem: null })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus className="h-4 w-4" />
                  새 콘텐츠 아이디어 작성
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* 푸터 */}
      <footer className="mt-16 border-t border-stone-200/80 bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            EduArchive · Firebase Authentication &amp; Cloud Firestore 실시간 연동 (무료 Spark 플랜)
          </p>
          <p className="text-slate-400">
            {isAdmin
              ? '관리자 모드로 로그인됨 (작성·수정·삭제 가능)'
              : '방문자 모드 (읽기 전용)'}
          </p>
        </div>
      </footer>

      {/* 상세 보기 모달 */}
      <DetailModal
        type={detailModal.type}
        item={activeDetailItem}
        isAdmin={isAdmin}
        onClose={() => setDetailModal({ type: null, id: null })}
        onEdit={(target) => {
          const targetType = detailModal.type;
          setDetailModal({ type: null, id: null });
          setFormModal({ isOpen: true, type: targetType, editingItem: target });
        }}
        onDelete={(target) => handleDeleteItem(detailModal.type, target)}
        onIdeaStatusChange={handleIdeaStatusChange}
      />

      {/* 추가 / 수정 폼 모달 */}
      <ItemFormModal
        isOpen={formModal.isOpen}
        type={formModal.type}
        editingItem={formModal.editingItem}
        saving={saving}
        onClose={() =>
          setFormModal({ isOpen: false, type: formModal.type, editingItem: null })
        }
        onSave={handleSaveItem}
      />
    </div>
  );
}
