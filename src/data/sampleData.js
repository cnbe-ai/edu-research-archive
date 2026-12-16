export const IDEA_STATUS_OPTIONS = [
  {
    id: 'idea',
    label: '아이디어 메모',
    badgeClass: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200',
  },
  {
    id: 'drafting',
    label: '초고 작성 중',
    badgeClass: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200',
  },
  {
    id: 'reviewing',
    label: '검토 · 다듬기',
    badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200',
  },
  {
    id: 'published',
    label: '발행 · 수업 적용 완료',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  },
];

export const SAMPLE_ARCHIVES = [
  {
    title: '생성형 AI 시대의 비판적 사고와 교육철학적 성찰',
    summary:
      'AI가 즉각적인 정답을 생성하는 환경에서 학습자의 사유 능력과 질문 생성 역량을 어떻게 재정의할 것인가를 탐구한 문헌 정리입니다. 존 듀이의 반성적 사고 5단계를 AI 협업 수업에 재적용할 이론적 근거를 담고 있습니다.',
    tags: ['AI교육', '교육철학', '비판적사고', '질문역량'],
    url: 'https://scholar.google.com',
  },
  {
    title: '고등교육에서의 프로젝트 기반 학습(PBL) 효과성 메타분석',
    summary:
      '최근 10년간 대학 수업에서 수행된 68편의 PBL 실증 연구를 종합해 학업성취도·협업역량·문제해결력에 미치는 효과 크기(Hedges g = 0.54)와 단계별 스캐폴딩의 중요성을 정리한 연구 아카이브입니다.',
    tags: ['PBL', '고등교육', '메타분석', '교수설계'],
    url: 'https://eric.ed.gov',
  },
  {
    title: '과정 중심 형성평가와 학습자 메타인지 발달의 상관관계',
    summary:
      '점수 중심의 총괄평가 대신 지속적인 성장 피드백을 제공했을 때, 학생들의 자기조절학습 전략과 학습 동기가 어떻게 변화하는지 분석한 핵심 논문 노트입니다.',
    tags: ['형성평가', '메타인지', '자기주도학습'],
    url: 'https://www.kci.go.kr',
  },
  {
    title: '질적 연구 방법론 입문: 생애사 면담 설계 및 개방 코딩 가이드',
    summary:
      '예비 교육연구자를 위해 유도 질문을 피하는 개방형 면담 질문지 작성법, 전사 자료 개방 코딩 절차, IRB 연구 윤리 체크리스트를 한눈에 정리한 참고 자료입니다.',
    tags: ['질적연구', '연구방법론', '대학원세미나'],
    url: 'https://www.notion.so',
  },
];

export const SAMPLE_IDEAS = [
  {
    title: "예비교사를 위한 '질문이 살아있는' 하브루타 + AI 피드백 워크숍",
    status: 'drafting',
    content:
      '• 수업 목표: 예비교사가 닫힌 질문을 열린 탐구 발문으로 전환하는 역량을 기른다.\n\n• 진행 구성 (90분)\n1) 1부 (25분): 수업 사례 비교 및 핵심 발문 3개 작성\n2) 2부 (35분): 짝 하브루타로 서로의 발문에 반론·심화 질문 덧붙이기\n3) 3부 (30분): 생성형 AI에 가상 학생 페르소나를 부여해 실시간 모의 발문 리허설 및 동료 피드백\n\n• 준비 자료: 활동지(Google Drive 링크 연결 예정), 발문 루브릭 체크리스트',
  },
  {
    title: '성적표 너머의 성장: 학부모와 나누는 형성평가 이야기 (브런치 3부작)',
    status: 'idea',
    content:
      '• 기획 의도: 점수 경쟁에 지친 학부모와 교사에게 과정 중심 평가의 진짜 의미를 쉬운 일상 언어로 전달한다.\n\n• 연재 목차 초안\n- 1화: "95점보다 중요한 오답의 기록" — 틀린 이유를 묻는 대화가 메타인지를 키우는 법\n- 2화: 가정에서 바로 쓰는 3분 성장 피드백 문장 5가지\n- 3화: 교실 속 포트폴리오 평가가 아이의 자기효능감을 바꾼 실제 사례',
  },
  {
    title: '교육학 고전 5분 해설: 존 듀이의 『민주주의와 교육』을 오늘의 교실에서 읽다',
    status: 'reviewing',
    content:
      '• 채널: 유튜브 숏폼 & 뉴스레터 카드뉴스\n\n• 도입 훅 (15초)\n"학교는 삶을 위한 준비가 아니라, 삶 그 자체다." — 100년 전 이 문장이 오늘날 수행평가와 AI 수업에 던지는 질문은 무엇일까요?\n\n• 본론 (3분)\n경험의 재구성 개념을 학생 프로젝트 수업과 동아리 활동 사례로 풀어내기.\n\n• 마무리 질문\n"여러분이 기억하는 가장 살아있던 수업의 순간은 언제였나요?"',
  },
  {
    title: '2026학년도 1학기 대학원 세미나 오리엔테이션: AI 연구 보조 윤리 가이드',
    status: 'published',
    content:
      '• 핵심 원칙\n1) 문헌 탐색과 구조화 아이디어 브레인스토밍에는 AI를 투명하게 활용할 수 있다.\n2) 인용 문헌의 원문 확인과 사실 검증의 최종 책임은 반드시 연구자 본인에게 있다.\n3) 연구 참여자의 면담 전사록 등 개인정보가 포함된 원자료는 외부 AI 도구에 입력하지 않는다.',
  },
];

export function getIdeaStatusMeta(statusId) {
  return IDEA_STATUS_OPTIONS.find((s) => s.id === statusId) || IDEA_STATUS_OPTIONS[0];
}

export function formatFirestoreDate(value) {
  if (!value) return '방금 전';
  if (typeof value === 'string') return value;
  if (typeof value?.toDate === 'function') {
    const d = value.toDate();
    return d.toISOString().slice(0, 10);
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return '방금 전';
}

export function getTimestampMillis(value) {
  if (!value) return Date.now();
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function normalizeExternalUrl(rawUrl) {
  if (!rawUrl || !rawUrl.trim()) return '';
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z]+:/i.test(trimmed)) return '';
  return `https://${trimmed}`;
}
