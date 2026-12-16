export const GEMINI_STORAGE_KEY = 'gemini_api_key';
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const GENERATION_TYPES = [
  {
    id: 'column',
    label: '연구 기반 칼럼/블로그 초고',
    defaultStatus: 'drafting',
    description: '독자 친화적인 도입·본론·마무리 구성의 칼럼 초고',
  },
  {
    id: 'lecture',
    label: '특강·강의안 구성안 (목차 및 핵심 메시지)',
    defaultStatus: 'drafting',
    description: '수업 목표, 시간 배분 목차, 핵심 발문과 활동안',
  },
  {
    id: 'research_ideas',
    label: '후속 연구 아이디어 3가지 제안',
    defaultStatus: 'idea',
    description: '연구 질문, 연구 방법, 기대 기여를 포함한 3가지 제안',
  },
];

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  localStorage.setItem(GEMINI_STORAGE_KEY, key.trim());
}

export function removeGeminiKey() {
  localStorage.removeItem(GEMINI_STORAGE_KEY);
}

function buildPrompt({ topic, selectedArchive, generationType }) {
  const typeInstructionMap = {
    column:
      '교육학 연구자의 따뜻하고 명료한 문체로 [연구 기반 칼럼/블로그 초고]를 작성해 주세요. 독자의 공감을 여는 도입, 연구 근거를 쉽게 풀어낸 본론 2~3개 소제목, 현장에 던지는 마무리 메시지로 구성해 주세요.',
    lecture:
      '교육학과 교수·강사가 바로 활용할 수 있는 [특강·강의안 구성안]을 작성해 주세요. 강의 목표, 단계별 목차(권장 시간 포함), 파트별 핵심 메시지, 학습자와 나눌 토론 발문 2~3개를 정리해 주세요.',
    research_ideas:
      '교육학 분야의 참신하고 실현 가능한 [후속 연구 아이디어 3가지]를 제안해 주세요. 각 아이디어마다 1) 가제, 2) 핵심 연구 질문, 3) 권장 연구 방법, 4) 교육 현장 및 학문적 의의를 깔끔하게 정리해 주세요.',
  };

  const referenceBlock = selectedArchive
    ? `\n[참고할 내 연구 아카이브 자료]\n- 제목: ${selectedArchive.title}\n- 핵심 요약: ${selectedArchive.summary}\n- 키워드 태그: ${(selectedArchive.tags || []).join(', ') || '없음'}\n`
    : '';

  const topicBlock = topic.trim()
    ? `\n[사용자 입력 주제 / 키워드]\n${topic.trim()}\n`
    : '';

  return `당신은 교육학 연구자와 교수를 돕는 전문 학술·콘텐츠 어시스턴트입니다.
아래 정보를 바탕으로 한국어로 바로 활용 가능한 결과물을 작성해 주세요.
${topicBlock}${referenceBlock}
[작성 요청]
${typeInstructionMap[generationType] || typeInstructionMap.column}

[출력 형식 규칙 - 반드시 지켜주세요]
- 첫 번째 줄은 반드시 "제목: "으로 시작하는 한 줄 제목만 작성하세요. (마크다운 기호 #이나 ** 없이)
- 두 번째 줄은 빈 줄로 두고, 세 번째 줄부터 본문 내용을 읽기 좋게 작성하세요.`;
}

function parseGeneratedText(rawText, fallbackTitle) {
  const cleaned = (rawText || '').trim();
  if (!cleaned) {
    return { title: fallbackTitle, content: '' };
  }

  const lines = cleaned.split(/\r?\n/);
  const firstNonEmptyIndex = lines.findIndex((line) => line.trim() !== '');
  if (firstNonEmptyIndex === -1) {
    return { title: fallbackTitle, content: cleaned };
  }

  const firstLine = lines[firstNonEmptyIndex].trim();
  const titleMatch = firstLine.match(/^(?:#+\s*)?(?:\*\*)?제목\s*[:：]\s*(.+?)(?:\*\*)?$/);

  if (titleMatch) {
    const title = titleMatch[1].replace(/\*\*/g, '').trim();
    const content = lines
      .slice(firstNonEmptyIndex + 1)
      .join('\n')
      .trim();
    return {
      title: title || fallbackTitle,
      content: content || cleaned,
    };
  }

  // 첫 줄이 제목: 형식이 아니더라도 짧으면 제목으로 활용
  const strippedFirst = firstLine.replace(/^#+\s*/, '').replace(/\*\*/g, '').trim();
  if (strippedFirst.length > 0 && strippedFirst.length <= 70 && lines.length > 2) {
    return {
      title: strippedFirst,
      content: lines
        .slice(firstNonEmptyIndex + 1)
        .join('\n')
        .trim(),
    };
  }

  return {
    title: fallbackTitle,
    content: cleaned,
  };
}

export async function generateResearchDraft({
  apiKey,
  topic,
  selectedArchive,
  generationType,
}) {
  const trimmedKey = (apiKey || '').trim();
  if (!trimmedKey) {
    throw new Error('먼저 위쪽 [AI 설정]에서 Gemini API 키를 입력하고 저장해 주세요.');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
    trimmedKey
  )}`;

  const prompt = buildPrompt({ topic, selectedArchive, generationType });

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.75,
        },
      }),
    });
  } catch {
    throw new Error('인터넷 연결을 확인한 뒤 다시 시도해 주세요.');
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(
        'API 키가 올바르지 않거나 만료되었습니다. Google AI Studio에서 키를 다시 확인해 주세요.'
      );
    }
    if (response.status === 429) {
      throw new Error(
        '잠시 요청이 너무 많았습니다. 30초 정도 기다린 뒤 다시 시도해 주세요.'
      );
    }
    throw new Error(
      `AI 초고 생성 중 일시적인 오류가 발생했습니다 (오류 코드: ${response.status}). 잠시 후 다시 시도해 주세요.`
    );
  }

  const data = await response.json();
  const textParts = data?.candidates?.[0]?.content?.parts || [];
  const rawText = textParts
    .map((part) => part.text || '')
    .join('\n')
    .trim();

  if (!rawText) {
    throw new Error('AI가 빈 응답을 반환했습니다. 주제를 조금 더 구체적으로 입력해 다시 시도해 주세요.');
  }

  const fallbackTitle =
    topic.trim() ||
    (selectedArchive ? `${selectedArchive.title} — AI 초고` : 'AI 생성 콘텐츠 초고');

  return parseGeneratedText(rawText, fallbackTitle);
}
