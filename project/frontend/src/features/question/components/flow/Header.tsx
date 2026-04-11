import Link from 'next/link'

export default function Header() {
  return (
    <header className="flex border-b p-1">
      <Link
        href="/home"
        className="flex items-center gap-2 font-bold transition-opacity hover:opacity-70"
      >
        <span>🌏</span>
        <span>HOME</span>
      </Link>
    </header>
  )
}
