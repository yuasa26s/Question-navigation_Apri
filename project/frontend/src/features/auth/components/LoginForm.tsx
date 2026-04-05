"use client";

import { useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // まずは画面確認用
    console.log("login:", { email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input
        type="email"
        placeholder="email@domain.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />

      <input
        type="password"
        placeholder="パスワード"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        className="h-12 w-full rounded border border-neutral-300 bg-white px-4 text-[16px] text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-neutral-400"
        required
      />

      <button
        type="submit"
        className="h-12 w-full rounded bg-black text-[16px] font-bold text-white hover:bg-neutral-800"
      >
        ログイン実行
      </button>
    </form>
  );
}