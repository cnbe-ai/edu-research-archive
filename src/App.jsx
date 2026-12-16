import { useState, useMemo, useEffect } from 'react';
import {
  BookMarked,
  BookOpen,
  Lightbulb,
  PenTool,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  INITIAL_ARCHIVE_ITEMS,
  STATUS_OPTIONS,
} from './data/sampleData';
import ArchiveCard from './components/ArchiveCard';
import DetailModal from './components/DetailModal';
import ItemFormModal from './components/ItemFormModal';

const STORAGE_KEY = 'edu-research-archive-items-v1';

export default function App() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_ARCHIVE_ITEMS;
  });

  const [activeCategory, setActiveCategory] = useState('all');
  const [onlyStarred, setOnlyStarred] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  const [selectedItemId, setSelectedItemId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId) || null,
    [items, selectedItemId]
  );

  // 통계 집계
  const stats = useMemo(
    () => ({
      total: items.length,
      paper: items.filter((i) => i.category === 'paper').length,
      lecture: items.filter((i) => i.category === 'lecture').length,
      content: items.filter((i) => i.category === 'content').length,
      starred: items.filter((i) => i.starred).length,
    }),
    [items]
  );

  // 인기 키워드 태그 상위 10개
  const popularTags = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      item.tags.forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);
  }, [items]);

  // 필터링된 목록
  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (onlyStarred && !item.starred) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (selectedTag && !item.tags.includes(selectedTag)) return false;
      if (query) {
        const haystack = [
          item.title,
          item.source,
          item.summary,
          item.notes,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [items, activeCategory, onlyStarred, statusFilter, selectedTag, searchQuery]);

  // 핸들러
  const handleToggleStar = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item
      )
    );
  };

  const handleStatusChange = (id, newStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus, updatedAt: today } : item
      )
    );
  };

  const handleSaveItem = (savedItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === savedItem.id);
      if (exists) {
        return prev.map((i) => (i.id === savedItem.id ? savedItem : i));
      }
      return [savedItem, ...prev];
    });
    setIsFormOpen(false);
    setEditingItem(null);
    setSelectedItemId(savedItem.id);
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setSelectedItemId(null);
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setSelectedItemId(null);
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setOnlyStarred(false);
    setStatusFilter('all');
    setSearchQuery('');
    setSelectedTag('');
  };

  const handleResetSampleData = () => {
    setItems(INITIAL_ARCHIVE_ITEMS);
    handleResetFilters();
  };

  const hasActiveFilters =
    activeCategory !== 'all' ||
    onlyStarred ||
    statusFilter !== 'all' ||
    searchQuery.trim() !== '' ||
    selectedTag !== '';

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      {/* 상단 네비게이션 바 */}
      <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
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

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-indigo-600 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>새 항목 추가</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* 인트로 배너 & 요약 통계 카드 */}
        <section className="mb-8 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] sm:p-7">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Research &amp; Teaching Workspace
              </span>
              <h2 className="font-serif-kr text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                읽은 논문과 떠오른 수업 영감을 한곳에
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                연구 문헌, 강의 아이디어, 칼럼·콘텐츠 기획을 카드 형태로 정리하고 태그로 빠르게 꺼내 보세요.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setOnlyStarred(false);
              }}
              className={`rounded-2xl border p-4 text-left transition-all ${
                activeCategory === 'all' && !onlyStarred
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-stone-200 bg-[#FAF9F6] text-slate-800 hover:border-stone-300'
              }`}
            >
              <p
                className={`text-xs font-medium ${
                  activeCategory === 'all' && !onlyStarred ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                전체 아카이브
              </p>
              <p className="mt-1 text-2xl font-bold">{stats.total}</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('paper');
                setOnlyStarred(false);
              }}
              className={`rounded-2xl border p-4 text-left transition-all ${
                activeCategory === 'paper' && !onlyStarred
                  ? 'border-indigo-500 bg-indigo-50/70'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-indigo-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">논문·문헌</p>
                <BookOpen className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.paper}</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('lecture');
                setOnlyStarred(false);
              }}
              className={`rounded-2xl border p-4 text-left transition-all ${
                activeCategory === 'lecture' && !onlyStarred
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-emerald-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">강의·수업</p>
                <Lightbulb className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.lecture}</p>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCategory('content');
                setOnlyStarred(false);
              }}
              className={`rounded-2xl border p-4 text-left transition-all ${
                activeCategory === 'content' && !onlyStarred
                  ? 'border-amber-500 bg-amber-50/70'
                  : 'border-stone-200 bg-[#FAF9F6] hover:border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-slate-500">콘텐츠·칼럼</p>
                <PenTool className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-1 text-2xl font-bold text-slate-900">{stats.content}</p>
            </button>
          </div>
        </section>

        {/* 검색 & 필터 컨트롤 */}
        <section className="mb-6 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* 카테고리 탭 */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id && !onlyStarred;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      setOnlyStarred(false);
                    }}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlyStarred((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  onlyStarred
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:bg-amber-50 hover:text-amber-700'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${onlyStarred ? 'fill-white' : ''}`} />
                즐겨찾기 ({stats.starred})
              </button>
            </div>

            {/* 검색창 & 상태 필터 */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="제목, 메모, 태그 검색..."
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

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="all">모든 진행 상태</option>
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 인기 태그 필터 바 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">주요 키워드:</span>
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
                      : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                <X className="h-3.5 w-3.5" />
                필터 초기화
              </button>
            )}
          </div>
        </section>

        {/* 결과 수 안내 */}
        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            총 <strong className="font-semibold text-slate-800">{filteredItems.length}</strong>개의
            항목이 표시되고 있습니다. (카드를 클릭하면 상세 메모를 볼 수 있어요)
          </span>
        </div>

        {/* 아카이브 카드 그리드 */}
        {filteredItems.length > 0 ? (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ArchiveCard
                key={item.id}
                item={item}
                onSelect={(clicked) => setSelectedItemId(clicked.id)}
                onToggleStar={handleToggleStar}
                onTagClick={(tag) => setSelectedTag((prev) => (prev === tag ? '' : tag))}
              />
            ))}
          </section>
        ) : (
          <section className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-slate-400">
              <Search className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">조건에 맞는 항목이 없습니다</h3>
            <p className="mt-1 text-sm text-slate-500">
              검색어나 필터를 초기화하거나 새로운 연구 아이디어를 기록해 보세요.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50"
              >
                필터 초기화
              </button>
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                새 항목 추가
              </button>
            </div>
          </section>
        )}
      </main>

      {/* 푸터 */}
      <footer className="mt-16 border-t border-stone-200/80 bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>
            EduArchive · 작성한 메모는 현재 브라우저에 자동 저장됩니다 (1단계 프론트엔드 샘플 버전).
          </p>
          <button
            type="button"
            onClick={handleResetSampleData}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-slate-500 transition-colors hover:bg-stone-100 hover:text-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            기본 샘플 데이터로 초기화
          </button>
        </div>
      </footer>

      {/* 상세 보기 모달 */}
      <DetailModal
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteItem}
        onToggleStar={handleToggleStar}
        onStatusChange={handleStatusChange}
      />

      {/* 새 항목 추가 / 수정 모달 */}
      <ItemFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />
    </div>
  );
}
