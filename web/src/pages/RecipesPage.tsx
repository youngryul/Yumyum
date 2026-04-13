import { useMemo, useState } from 'react'
import { useSyncedInventory } from '../hooks/useSyncedInventory'
import { useSyncedRecipes } from '../hooks/useSyncedRecipes'
import {
  inventoryNamesToHints,
  suggestRecipesFromIngredients,
  type AiRecipeSuggestion,
} from '../lib/aiRecipes'
import { createId } from '../lib/ids'
import { addRecipe, deleteRecipe } from '../lib/recipeStore'
import type { Recipe } from '../domain/types'

/**
 * 레시피 저장·목록과 AI 스타일 추천(로컬 규칙)을 제공합니다.
 */
export function RecipesPage() {
  const recipes = useSyncedRecipes()
  const inventory = useSyncedInventory()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tags, setTags] = useState('')
  const [aiExtra, setAiExtra] = useState('')

  const hints = useMemo(
    () => inventoryNamesToHints(inventory.map((i) => i.name)),
    [inventory],
  )

  const aiSuggestions: AiRecipeSuggestion[] = useMemo(() => {
    const extra = aiExtra
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    const merged = [...hints, ...extra]
    return suggestRecipesFromIngredients(merged)
  }, [hints, aiExtra])

  const saveRecipe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const now = new Date().toISOString()
    const recipe: Recipe = {
      id: createId(),
      title: title.trim(),
      body: body.trim(),
      tags: tags
        .split(/[,，#]+/)
        .map((t) => t.trim())
        .filter(Boolean),
      createdAt: now,
    }
    addRecipe(recipe)
    setTitle('')
    setBody('')
    setTags('')
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <header>
        <h1 className="font-display text-2xl text-text">레시피</h1>
        <p className="mt-1 text-sm text-text-muted">
          성공한 조합을 남기고, 재고로 빠른 아이디어도 받아 보세요
        </p>
      </header>

      <section className="rounded-[var(--radius-card)] bg-peach-soft/60 p-4 shadow-[var(--shadow-card)]">
        <h2 className="font-display text-lg text-text">
          🤖 AI 레시피 추천 (데모)
        </h2>
        <p className="mt-1 text-xs text-text-muted">
          실제 서비스에서는 LLM·추천 API로 교체할 수 있어요. 지금은 재고 이름과
          아래 재료로 규칙 매칭합니다.
        </p>
        <label className="mt-3 block text-sm text-text">
          추가 재료 (쉼표로 구분)
          <input
            className="mt-1 w-full rounded-xl border border-stroke bg-surface-elevated px-3 py-2 text-sm text-text outline-none focus:border-mint"
            value={aiExtra}
            onChange={(e) => setAiExtra(e.target.value)}
            placeholder="예: 계란, 밥, 김치"
          />
        </label>
        <p className="mt-2 text-xs text-text-muted">
          인식된 재고:{' '}
          {hints.length ? hints.join(', ') : '재고가 비었어요 — 냉장고에 추가해 보세요'}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {aiSuggestions.length === 0 ? (
            <li className="text-sm text-text-muted">
              매칭된 추천이 없어요. 재료를 더 적어 보세요.
            </li>
          ) : (
            aiSuggestions.map((s) => (
              <li
                key={s.title}
                className="rounded-2xl border border-stroke bg-surface-elevated px-3 py-2 text-sm"
              >
                <span className="font-medium text-text">{s.title}</span>
                <span className="ml-2 text-xs text-text-muted">
                  약 {s.minutes}분
                </span>
                <p className="mt-1 text-text-muted">{s.summary}</p>
              </li>
            ))
          )}
        </ul>
      </section>

      <form
        onSubmit={saveRecipe}
        className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4 shadow-[var(--shadow-card)]"
      >
        <h2 className="font-display text-lg text-text">새 레시피 저장</h2>
        <label className="text-sm font-medium text-text">
          제목
          <input
            className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label className="text-sm font-medium text-text">
          만드는 법·메모
          <textarea
            className="mt-1 min-h-24 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>
        <label className="text-sm font-medium text-text">
          태그 (# 또는 쉼표)
          <input
            className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="한식, 자취, 야식"
          />
        </label>
        <button
          type="submit"
          className="rounded-2xl bg-mint py-3 text-sm font-medium text-text"
        >
          저장
        </button>
      </form>

      <section>
        <h2 className="font-display text-lg text-text">저장된 레시피</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {recipes.length === 0 ? (
            <li className="text-sm text-text-muted">아직 없어요</li>
          ) : (
            recipes.map((r) => (
              <li
                key={r.id}
                className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated px-3 py-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-text">{r.title}</p>
                    {r.tags.length > 0 ? (
                      <p className="mt-1 text-xs text-text-muted">
                        {r.tags.map((t) => `#${t}`).join(' ')}
                      </p>
                    ) : null}
                    {r.body ? (
                      <p className="mt-2 whitespace-pre-wrap text-sm text-text-muted">
                        {r.body}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="shrink-0 text-xs text-peach"
                    onClick={() => deleteRecipe(r.id)}
                  >
                    삭제
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  )
}
