export default function SearchPanel() {
  return (
    <div className="w-70 rounded-lg bg-blue-100 p-6 text-center">
      <input
        type="text"
        placeholder="🔍検索..."
        className="mb-2 w-full border p-2"
      />
      <button className="mt-2">
        ナレッジから
        <br />
        ヒントを見つけます
      </button>
    </div>
  )
}
