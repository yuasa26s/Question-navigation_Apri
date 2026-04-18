// ※重要：このファイルはCI（GitHub Actions）の疎通確認および、
// フロントエンドの基本設定（Path Alias, Vitest, Fetch Mock）が壊れていないかを
// 監視するためのものです。削除しないでください。

import { it, test, expect, vi } from 'vitest'
import { fetchQuestion } from '@/features/question/questionApi'

test('Frontend Baseline Test', () => {
  const status = 'ready'
  expect(status).toBe('ready')
})

it('正常にデータを取得できること', async () => {
  const mockData = { id: 'uuid-123', generated_question: 'テスト質問' }

  // fetchをモック化
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(mockData),
  })

  const result = await fetchQuestion('uuid-123')
  expect(result.id).toBe('uuid-123')
  expect(result.generated_question).toBe('テスト質問')
})
