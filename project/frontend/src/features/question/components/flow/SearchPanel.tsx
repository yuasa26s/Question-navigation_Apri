'use client'

import { LuSearch } from 'react-icons/lu'

export default function SearchPanel() {
  return (
    <div className="flex h-40 w-72 flex-col items-center justify-center rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      {/* 検索窓エリア */}
      <div className="relative mb-3 w-full">
        {/* アイコンを配置（アクセシビリティのため濃いグレーに） */}
        <LuSearch className="absolute left-3 top-3 text-gray-500" size={16} />
        <input
          type="text"
          placeholder="検索..."
          className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm text-gray-900 outline-none transition-all focus:border-[#004BB1]"
        />
      </div>

      {/* ボタン */}
      <button className="group w-full cursor-pointer rounded-lg bg-[#E6F2FF] py-3 text-center transition-colors hover:bg-[#D1EEFF]">
        <p className="text-xs font-bold text-[#004BB1]">
          ナレッジから
          <br />
          ヒントを見つけます
        </p>
      </button>
    </div>
  )
}
