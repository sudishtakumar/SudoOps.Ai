export default function Header() {
  return (
    <header className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6">
      <h1 className="text-sm font-semibold text-gray-300">Agentic Engineering Platform</h1>
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-500">sudoops.ai@gmail.com</span>
        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">S</div>
      </div>
    </header>
  )
}
