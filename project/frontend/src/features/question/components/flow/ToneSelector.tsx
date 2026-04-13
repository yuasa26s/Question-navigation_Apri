'use client'

import { useState } from 'react'

const TONES = [
  { label: '丁寧　上司向け', value: 'polite' },
  { label: 'カジュアル　同僚向け', value: 'casual' },
  { label: '簡潔　誰にでも', value: 'concise' },
  { label: 'フラット　事実ベース', value: 'flat' },
]

type Props = {
  onSelect: (tone: string) => void
}

export default function ToneSelector({ onSelect }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState(TONES[3]) // デフォルト：フラット

  return (
    <div className="absolute right-4 top-4 z-20 w-52">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer rounded-md border border-blue-400 bg-blue-50 p-2 shadow-sm transition-colors hover:bg-blue-100"
      >
        <div className="flex items-center justify-between text-[11px] font-bold text-blue-700">
          <span>編集モード 文体を整える</span>
          <span
            className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
          >
            ▼
          </span>
        </div>
      </div>

      {isOpen && (
        <ul className="mt-1 overflow-hidden rounded-md border border-blue-200 bg-white p-1 shadow-lg">
          {TONES.map((tone) => (
            <li
              key={tone.value}
              className={`cursor-pointer rounded px-2 py-2 text-[11px] transition-colors hover:bg-blue-50 ${
                selected.value === tone.value
                  ? 'bg-blue-100 font-bold text-blue-800'
                  : 'text-gray-600'
              }`}
              onClick={() => {
                setSelected(tone)
                setIsOpen(false)
                onSelect(tone.value)
              }}
            >
              {tone.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
