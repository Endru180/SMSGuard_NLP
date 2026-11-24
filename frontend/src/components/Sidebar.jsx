export default function Sidebar({ currentPage, setCurrentPage }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "demo", label: "Demo" },
    { id: "method", label: "Method" },
    { id: "data", label: "Data & Results" },
    { id: "research", label: "Research & About" },
  ];

  return (
    <aside className="on-ink z-10 flex flex-col gap-4 bg-ink px-6 py-4 text-paper lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:gap-10 lg:px-6 lg:py-8">
      <p className="display text-2xl text-paper">SMS Guard</p>
      <nav
        aria-label="Main"
        className="-mx-2 flex gap-1 overflow-x-auto lg:mx-0 lg:flex-col lg:gap-2 lg:overflow-visible"
      >
        {links.map((link) => {
          const active = currentPage === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setCurrentPage(link.id)}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 cursor-pointer whitespace-nowrap rounded-[3px] border-[1.5px] px-4 py-2 text-left font-display text-base font-bold ${
                active
                  ? "border-signal bg-signal text-ink"
                  : "border-transparent text-paper hover:border-paper"
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
