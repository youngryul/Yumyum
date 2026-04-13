/** AI 레시피 추천 한 건. */
export interface AiRecipeSuggestion {
  title: string
  minutes: number
  summary: string
  uses: string[]
}

const TEMPLATES: AiRecipeSuggestion[] = [
  {
    title: '계란 두부 덮밥',
    minutes: 15,
    summary: '남은 밥에 계란·두부를 넣고 간장으로 빠르게 마무리해요.',
    uses: ['계란', '두부', '밥'],
  },
  {
    title: '팬트리 토마토 파스타',
    minutes: 20,
    summary: '토마토 통조림과 마늘만 있어도 카페 감성 한 접시.',
    uses: ['토마토', '파스타', '마늘'],
  },
  {
    title: '냉장고 채소 볶음',
    minutes: 12,
    summary: '남은 채소를 한팬에 볶고 참깨·간장으로 풍미를 살려요.',
    uses: ['당근', '양파', '애호박'],
  },
  {
    title: '된장찌개 리셋',
    minutes: 18,
    summary: '냉장 재료를 넣고 끓이기만 하면 끝나는 집밥 스테디셀러.',
    uses: ['된장', '두부', '감자'],
  },
]

function normalize(s: string): string {
  return s.trim().toLowerCase()
}

/**
 * 보유 재료 문자열 목록을 바탕으로 규칙 기반 레시피 후보를 고릅니다.
 * (실제 LLM 연동 시 이 함수를 API 호출로 교체하면 됩니다.)
 */
export function suggestRecipesFromIngredients(
  ingredients: string[],
): AiRecipeSuggestion[] {
  const set = new Set(ingredients.map(normalize).filter(Boolean))
  const scored = TEMPLATES.map((t) => {
    const hit = t.uses.filter((u) => set.has(normalize(u))).length
    return { t, hit }
  })
    .filter((x) => x.hit > 0)
    .sort((a, b) => b.hit - a.hit)
  return scored.map((x) => x.t)
}

/**
 * 재고 품목 이름에서 재료 힌트를 뽑습니다.
 */
export function inventoryNamesToHints(names: string[]): string[] {
  return [...new Set(names.map((n) => n.trim()).filter(Boolean))]
}
