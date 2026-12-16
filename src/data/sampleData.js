export const CATEGORIES = [
  {
    id: 'all',
    label: '전체 보기',
    shortLabel: '전체',
  },
  {
    id: 'paper',
    label: '논문·문헌',
    shortLabel: '논문·문헌',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
    dotClass: 'bg-indigo-500',
  },
  {
    id: 'lecture',
    label: '강의·수업 아이디어',
    shortLabel: '강의·수업',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
    dotClass: 'bg-emerald-500',
  },
  {
    id: 'content',
    label: '콘텐츠·칼럼 기획',
    shortLabel: '콘텐츠·칼럼',
    badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200/80',
    dotClass: 'bg-amber-500',
  },
];

export const STATUS_OPTIONS = [
  {
    id: 'idea',
    label: '아이디어 메모',
    className: 'bg-slate-100 text-slate-700',
  },
  {
    id: 'reading',
    label: '읽는 중 · 정리 중',
    className: 'bg-sky-50 text-sky-700',
  },
  {
    id: 'writing',
    label: '집필 · 제작 중',
    className: 'bg-violet-50 text-violet-700',
  },
  {
    id: 'done',
    label: '완료 · 발행됨',
    className: 'bg-teal-50 text-teal-700',
  },
];

export const INITIAL_ARCHIVE_ITEMS = [
  {
    id: 'item-1',
    category: 'paper',
    title: '생성형 AI 시대의 비판적 사고와 교육철학적 성찰',
    source: '교육철학연구 · 2025년 제47권 2호',
    status: 'reading',
    starred: true,
    updatedAt: '2026-12-14',
    summary:
      'AI가 즉각적인 정답을 생성하는 환경에서 학습자의 사유 능력과 질문 생성 역량을 어떻게 재정의할 것인가를 탐구한 문헌 정리입니다.',
    notes:
      '• 핵심 논점: 정보 검색에서 "프롬프트 구성 및 비판적 검증"으로 교육 목표의 중심축이 이동해야 함.\n• 존 듀이의 반성적 사고(Reflective Thinking) 5단계를 AI 협업 수업에 재적용할 수 있는 이론적 근거를 제시.\n• 후속 연구 아이디어: 대학생 대상 AI 응답 오류 검증 과제 설계 및 사전-사후 비판적 사고력 측정.',
    tags: ['AI교육', '교육철학', '비판적사고', '질문역량'],
  },
  {
    id: 'item-2',
    category: 'lecture',
    title: "예비교사를 위한 '질문이 살아있는' 하브루타 + AI 피드백 워크숍",
    source: '학부 전공수업 · 교수학습이론과 실제 (6주차)',
    status: 'writing',
    starred: true,
    updatedAt: '2026-12-12',
    summary:
      '예비교사들이 짝 토론으로 수업 발문을 설계하고, AI를 가상 학생 페르소나로 활용해 모의 수업을 리허설하는 90분 참여형 수업안입니다.',
    notes:
      '• 1부 (25분): 닫힌 질문 vs 열린 질문 사례 비교 및 핵심 발문 3개 작성\n• 2부 (35분): 짝 하브루타로 서로의 발문에 반론·심화 질문 덧붙이기\n• 3부 (30분): 생성형 AI에 "수업에 집중하지 못하는 중학생" 페르소나를 부여해 실시간 모의 발문 실습 및 동료 피드백\n• 준비물: 활동지 PDF, 발문 루브릭 체크리스트',
    tags: ['예비교사', '수업혁신', '하브루타', 'AI활용수업'],
  },
  {
    id: 'item-3',
    category: 'content',
    title: '성적표 너머의 성장: 학부모와 나누는 형성평가 이야기',
    source: '교육학 뉴스레터 & 브런치 연재 기획 (3부작)',
    status: 'idea',
    starred: false,
    updatedAt: '2026-12-10',
    summary:
      '점수 중심의 총괄평가에 지친 학부모와 교사에게 과정 중심 형성평가의 진짜 의미를 일상 언어로 풀어내는 대중 칼럼 시리즈입니다.',
    notes:
      '• 1화: "95점보다 중요한 오답의 기록" — 틀린 이유를 묻는 대화가 메타인지를 키우는 법\n• 2화: 가정에서 바로 쓰는 3분 성장 피드백 문장 5가지\n• 3화: 교실 속 포트폴리오 평가가 아이의 자기효능감을 바꾼 실제 사례\n• 톤앤매너: 학술 용어는 최소화하고, 실제 교실 에피소드와 따뜻한 인포그래픽 활용',
    tags: ['형성평가', '칼럼', '학부모소통', '메타인지'],
  },
  {
    id: 'item-4',
    category: 'paper',
    title: '고등교육에서의 프로젝트 기반 학습(PBL) 효과성 메타분석',
    source: 'Higher Education Research & Development · 2024',
    status: 'done',
    starred: false,
    updatedAt: '2026-12-06',
    summary:
      '최근 10년간 대학 수업에서 수행된 68편의 PBL 실증 연구를 종합해 학업성취도·협업역량·문제해결력에 미치는 효과 크기를 정리했습니다.',
    notes:
      '• 전체 평균 효과 크기(Hedges g) = 0.54 (중간 이상의 유의미한 긍정 효과)\n• 특히 스캐폴딩(단계별 체크포인트)과 동료평가가 병행된 수업에서 무임승차 문제가 크게 감소함.\n• 시사점: 자유로운 주제 선정만큼이나 "중간 피드백 루틴" 설계가 성패를 가름.',
    tags: ['PBL', '고등교육', '메타분석', '교수설계'],
  },
  {
    id: 'item-5',
    category: 'content',
    title: '교육학 고전 5분 해설: 존 듀이의 『민주주의와 교육』을 오늘의 교실에서 읽다',
    source: '유튜브 숏폼 & 블로그 카드뉴스 시리즈',
    status: 'writing',
    starred: true,
    updatedAt: '2026-12-03',
    summary:
      '100년 전 교육철학 고전의 핵심 문장을 뽑아 오늘날 교실과 온라인 학습 환경의 고민과 연결하는 5분 해설 콘텐츠 기획입니다.',
    notes:
      '• 도입 훅(15초): "학교는 삶을 위한 준비가 아니라, 삶 그 자체다" — 이 문장이 오늘날 수행평가에 던지는 질문\n• 본론(3분): 경험의 재구성 개념을 학생 동아리·프로젝트 수업 사례로 쉽게 설명\n• 마무리(1분): 시청자에게 던지는 한 줄 사유 질문 & 다음 회차 예고(파울루 프레이리)',
    tags: ['존듀이', '교육고전', '유튜브기획', '교육철학'],
  },
  {
    id: 'item-6',
    category: 'lecture',
    title: '질적 연구 방법론 입문: 생애사 면담 실습 및 개방 코딩 가이드',
    source: '대학원 세미나 · 교육연구방법론 특강',
    status: 'done',
    starred: false,
    updatedAt: '2026-11-28',
    summary:
      '질적 연구를 처음 접하는 대학원생들이 면담 질문지를 구성하고 전사 자료에서 핵심 범주를 도출하는 실습형 세미나 자료입니다.',
    notes:
      '• 유도 질문을 피하고 참여자의 내러티브를 열어주는 개방형 질문 예시 10선\n• 15분 모의 면담 → 핵심 구간 전사 → 팀별 개방 코딩 및 축 코딩 비교 활동\n• 연구 윤리(IRB 동의서 설명, 익명화 원칙) 체크리스트 포함',
    tags: ['질적연구', '대학원세미나', '연구방법론', '면담실습'],
  },
];

export function getCategoryMeta(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[1];
}

export function getStatusMeta(statusId) {
  return STATUS_OPTIONS.find((s) => s.id === statusId) || STATUS_OPTIONS[0];
}
