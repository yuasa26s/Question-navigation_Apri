'use client'

import ActionButton from '@/features/question/components/flow/ActionButton'

export const LogoutButton = () => {
  return (
    <div className="flex justify-end">
      <ActionButton
        label="ログアウト"
        href="/login"
        className="bg-gray-200 px-4 py-1 text-gray-600 transition hover:bg-gray-300"
      />
    </div>
  )
}
