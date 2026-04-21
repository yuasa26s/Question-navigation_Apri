import LoginForm from './LoginForm'

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center px-4 py-10">
        <div className="mb-12 mt-8 text-center">
          <p className="mb-3 text-[18px] font-medium text-neutral-700">
            言語化サポートツール
          </p>
          <h1 className="text-5xl font-extrabold tracking-tight text-black">
            しつもんナビ
          </h1>
        </div>

        <section className="w-full max-w-[460px] bg-white px-4 py-6">
          <div className="mb-6 text-center">
            <h2 className="text-[20px] font-bold text-black">ログイン</h2>
            <p className="mt-2 text-sm text-neutral-700">
              このアプリに登録済みのメールアドレスを入力してください
            </p>
          </div>

          <LoginForm />

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-neutral-300" />
            <span className="text-sm text-neutral-500">
              または次の方法で続行
            </span>
            <div className="h-px flex-1 bg-neutral-300" />
          </div>

          <button
            type="button"
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded border border-neutral-300 bg-white px-4 text-base font-medium text-neutral-800 hover:bg-neutral-50"
          >
            <span className="text-xl font-bold text-[#4285F4]">G</span>
            <span>Google</span>
          </button>

          <p className="mt-6 text-center text-xs leading-6 text-neutral-500">
            続行することで、
            <span className="font-semibold text-neutral-700">利用規約</span>と
            <span className="font-semibold text-neutral-700">
              プライバシーポリシー
            </span>
            に同意したことになります。
          </p>
        </section>
      </div>
    </main>
  )
}
