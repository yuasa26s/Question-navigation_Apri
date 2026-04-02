import Header from '@/features/question/components/flow/Header'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
    {/*min-h-screen:画面いっぱいに高さを広げる　bg-gray-50:背景色をグレー５０　p-8:余白の大きさ  */}
    <Header />
      <p className="text-center text-lg text-gray-500 mt-10">言語化サポートツール</p>
      <h1 className="text-3xl font-bold text-center mb-8">しつもんナビ</h1>
      <div className="flex gap-4 justify-center mb-8 mt-20">
      {/* flex:中の要素を横並び */}
        <div className="bg-yellow-200 p-8 rounded-lg w-70 text-center">
        {/*rounded-lg:角を丸く  */}
       <a href="/questions/type">
         <p className="text-lg font-bold">困っていることを整理する</p>
         <p className="text-sm">今の状況を言語化して、質問や検索につなげます</p>
       </a>
        </div>
        <div className="bg-blue-100 p-6 rounded-lg w-70">
          <input type="text" placeholder="検索..." className="border p-2 w-full mb-2"/>
          <button>ナレッジからヒントを見つけます</button>
        </div>
      </div>
      <div className="flex justify-end">
        <div className="bg-green-200 p-6 rounded-lg w-55">
          <a href="/questions/dashboard">ダッシュボードを見る</a>
        </div>
      </div>
    </div>
  )
}