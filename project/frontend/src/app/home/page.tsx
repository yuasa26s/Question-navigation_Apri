import Header from '@/features/question/components/flow/Header'
import MenuCard from '@/features/question/components/flow/MenuCard'
import SearchPanel from '@/features/question/components/flow/SearchPanel'
import ActionButton from '@/features/question/components/flow/ActionButton'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/*min-h-screen:画面いっぱいに高さを広げる　bg-gray-50:背景色をグレー５０　p-8:余白の大きさ  */}
      <Header />
      <p className="mt-10 text-center text-lg text-gray-500">
        言語化サポートツール
      </p>
      <h1 className="mb-8 text-center text-3xl font-bold">しつもんナビ</h1>
      <div className="mb-8 mt-20 flex justify-center gap-4">
        {/* flex:中の要素を横並び */}
        <MenuCard
          title="困っていることを整理する"
          description={
            <>
              今の状況を言語化して、
              <br />
              質問や検索につなげます
            </>
          }
          href="/questions/type"
        />
        <SearchPanel />
      </div>
      <div className="flex justify-end">
        <ActionButton
          label="ダッシュボードを見る"
          href="/questions/dashboard"
          className="bg-green-200 px-8 py-4 text-black transition-opacity hover:opacity-80"
          description="過去の自分の質問履歴を確認します"
        />
      </div>
    </div>
  )
}
