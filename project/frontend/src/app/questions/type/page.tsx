'use client'

import { useRouter } from 'next/navigation'
import Header from '@/features/question/components/flow/Header'
import SelectionCard from '@/features/question/components/flow/SelectionCard'
import { useQuestionStore } from '@/features/question/store/useQuestionStore'
import { LuCompass } from 'react-icons/lu'

export default function QuestionType() {
  const router = useRouter()
  const { setProblemType } = useQuestionStore()

  const options = [
    { label: '用語', value: 'terminology' },
    { label: '手順', value: 'procedure' },
    { label: 'エラー', value: 'error' },
    { label: '前提知識', value: 'prerequisite' },
    { label: '状況理解不足', value: 'understanding' },
    {
      label: '分類できない\n（自動判定）',
      value: 'unclassified',
      variant: 'secondary' as const,
    },
  ]

  const handleSelect = (value: string) => {
    setProblemType(value)
    router.push('/questions/interview')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto w-full max-w-[1000px]">
        <Header
          title={
            <div className="flex items-center gap-2">
              <span>Step 1：</span>
              <LuCompass className="text-[#004BB1]" size={24} strokeWidth={2} />
              <span>詰まりの種類を選ぶ</span>
            </div>
          }
        />
        <div className="flex flex-col items-center p-8">
          <div className="mt-10 text-center">
            <p className="text-2xl font-bold text-gray-800">
              あなたの状況に最も近いものを選んでください。
            </p>
            <p className="text-2xl font-bold text-gray-800">
              迷った場合は「分類できない（自動判定）」を選べます。
            </p>
          </div>

          <div className="gap-15 mx-auto mt-8 grid max-w-3xl grid-cols-3">
            {options.map((opt) => (
              <SelectionCard
                key={opt.value}
                label={opt.label}
                variant={opt.variant}
                onClick={() => handleSelect(opt.value)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
