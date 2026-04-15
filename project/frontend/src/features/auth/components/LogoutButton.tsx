"use client";

import ActionButton from '@/features/question/components/flow/ActionButton'

export const LogoutButton = () => {
  return (
    <div className="flex justify-end">
      <ActionButton
        label="ログアウト"
        href="/logout"
        className="bg-gray-200 text-gray-600 px-4 py-1 hover:bg-gray-300 transition"
      />
    </div>
  );
};
