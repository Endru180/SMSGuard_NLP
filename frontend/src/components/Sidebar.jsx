export default function Sidebar({ currentPage, setCurrentPage }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "demo", label: "Demo" },
    { id: "method", label: "Method" },
    { id: "data", label: "Data & Results" },
    { id: "research", label: "Research & About" },
  ];

  return (
    <aside className="w-64 bg-[#1a1a1a] text-white min-h-screen p-6 flex flex-col">
      <h1 className="text-2xl font-bold mb-8">SMS Guard</h1>
      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <button
            key={link.id}
            onClick={() => setCurrentPage(link.id)}
            className={`text-left px-4 py-2 rounded-md transition ${
              currentPage === link.id
                ? "bg-[#ff6b35] text-white"
                : "hover:bg-gray-700"
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
