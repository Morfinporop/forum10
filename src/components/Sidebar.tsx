import { useForumStore } from '../store';

interface SidebarProps {
  onNavigate: (page: string, id?: string) => void;
  currentPage: string;
}

export default function Sidebar({ onNavigate, currentPage }: SidebarProps) {
  const { categories, channels, posts } = useForumStore();

  const stats = {
    categories: categories.length,
    channels: channels.length,
    posts: posts.length,
    replies: posts.reduce((acc, p) => acc + (p.replies?.length || 0), 0)
  };

  const pages = [
    { id: 'policy', label: 'Политика', icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
      </svg>
    )},
    { id: 'rules', label: 'Правила', icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
      </svg>
    )},
    { id: 'about', label: 'О проекте', icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
      </svg>
    )}
  ];

  return (
    <aside className="hidden lg:block w-72 shrink-0">
      <div className="sticky top-24 space-y-5">
        {/* Stats - без заголовка "Статистика" */}
        <div className="glass-strong rounded-2xl p-5 animate-fade-in">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-white/[0.08] to-white/[0.03] rounded-xl p-4 text-center border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 hover:scale-105 cursor-default group">
              <p className="text-2xl font-bold text-gradient mb-1">{stats.categories}</p>
              <p className="text-xs text-white/40 group-hover:text-white/60 transition-colors">Разделов</p>
            </div>
            <div className="bg-gradient-to-br from-white/[0.08] to-white/[0.03] rounded-xl p-4 text-center border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 hover:scale-105 cursor-default group">
              <p className="text-2xl font-bold text-gradient mb-1">{stats.channels}</p>
              <p className="text-xs text-white/40 group-hover:text-white/60 transition-colors">Каналов</p>
            </div>
            <div className="bg-gradient-to-br from-white/[0.08] to-white/[0.03] rounded-xl p-4 text-center border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 hover:scale-105 cursor-default group">
              <p className="text-2xl font-bold text-gradient mb-1">{stats.posts}</p>
              <p className="text-xs text-white/40 group-hover:text-white/60 transition-colors">Тем</p>
            </div>
            <div className="bg-gradient-to-br from-white/[0.08] to-white/[0.03] rounded-xl p-4 text-center border border-white/[0.06] hover:border-white/[0.12] transition-all duration-300 hover:scale-105 cursor-default group">
              <p className="text-2xl font-bold text-gradient mb-1">{stats.replies}</p>
              <p className="text-xs text-white/40 group-hover:text-white/60 transition-colors">Ответов</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="glass-strong rounded-2xl p-5 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <h3 className="font-semibold mb-4 text-white/80 flex items-center gap-2">
            <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
            </svg>
            Информация
          </h3>
          <div className="space-y-2">
            {pages.map((page, i) => (
              <button
                key={page.id}
                onClick={() => onNavigate(page.id)}
                style={{ animationDelay: `${150 + i * 50}ms` }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 animate-fade-in ${
                  currentPage === page.id
                    ? 'bg-white text-black shadow-lg shadow-white/10'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {page.icon}
                <span className="text-sm font-medium">{page.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
