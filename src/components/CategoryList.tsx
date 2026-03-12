import { useForumStore } from '../store';

interface CategoryListProps {
  onOpenChannel: (channelId: string) => void;
}

export default function CategoryList({ onOpenChannel }: CategoryListProps) {
  const { categories, channels, posts } = useForumStore();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="glass-strong rounded-3xl p-8 relative overflow-hidden group">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-white/[0.02]"></div>
        <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/[0.03] rounded-full blur-3xl group-hover:bg-white/[0.05] transition-all duration-700"></div>
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-white/[0.02] rounded-full blur-2xl"></div>
        
        <div className="relative flex items-center gap-6">
          <div className="relative">
            <img
              src="https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png"
              alt="LostRP"
              className="w-20 h-20 rounded-2xl shadow-2xl shadow-black/50 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
            />
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2 text-gradient">Добро пожаловать на LostRP</h1>
            <p className="text-white/50 text-lg">Garry's Mod сервер — жалобы, предложения, обсуждения</p>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories.length === 0 ? (
        <div className="glass-strong rounded-3xl p-16 text-center relative overflow-hidden">
          {/* Decorative */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white/[0.03] rounded-full blur-3xl"></div>
          
          <div className="relative">
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/10">
              <svg className="w-12 h-12 text-white/20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white/70 mb-3">Нет разделов</h2>
            <p className="text-white/40 text-lg">Администратор ещё не создал разделы</p>
          </div>
        </div>
      ) : (
        categories.map((category, categoryIndex) => {
          const categoryChannels = channels.filter(c => c.categoryId === category.id);
          
          return (
            <div 
              key={category.id} 
              className="category-card glass-strong rounded-3xl overflow-hidden"
              style={{ animationDelay: `${categoryIndex * 100}ms` }}
            >
              {/* Category header */}
              <div className="p-5 border-b border-white/[0.06] flex items-center gap-4 bg-gradient-to-r from-white/[0.02] to-transparent">
                {category.icon ? (
                  <img
                    src={category.icon}
                    alt=""
                    className="w-12 h-12 rounded-xl object-cover border border-white/10 shadow-lg"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/15 to-white/5 flex items-center justify-center border border-white/10">
                    <svg className="w-6 h-6 text-white/50" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/>
                    </svg>
                  </div>
                )}
                <div>
                  <h2 className="font-bold text-lg text-white/90">{category.name}</h2>
                  <p className="text-sm text-white/40">{category.description}</p>
                </div>
                <div className="ml-auto text-right">
                  <span className="text-sm text-white/30">{categoryChannels.length} каналов</span>
                </div>
              </div>

              {/* Channels */}
              {categoryChannels.length === 0 ? (
                <div className="p-8 text-center text-white/30 text-sm">
                  Нет каналов в этом разделе
                </div>
              ) : (
                <div className="divide-y divide-white/[0.04]">
                  {categoryChannels.map((channel, channelIndex) => {
                    const channelPosts = posts.filter(p => p.channelId === channel.id && !p.isHidden);
                    const lastPost = channelPosts.sort((a, b) => 
                      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    )[0];

                    return (
                      <button
                        key={channel.id}
                        onClick={() => onOpenChannel(channel.id)}
                        style={{ animationDelay: `${(categoryIndex * 100) + (channelIndex * 50)}ms` }}
                        className="w-full p-5 flex items-center gap-4 hover:bg-white/[0.04] transition-all duration-300 text-left group animate-fade-in"
                      >
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/[0.08] group-hover:border-white/15 group-hover:from-white/15 group-hover:to-white/[0.08] transition-all duration-300">
                          <svg className="w-5 h-5 text-white/50 group-hover:text-white/70 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-white/80 group-hover:text-white transition-colors duration-300">{channel.name}</h3>
                          <p className="text-sm text-white/40 truncate group-hover:text-white/50 transition-colors">{channel.description}</p>
                        </div>
                        <div className="text-right shrink-0 mr-2">
                          <p className="text-sm font-medium text-white/50 group-hover:text-white/70 transition-colors">
                            {channelPosts.length} <span className="text-white/30">тем</span>
                          </p>
                          {lastPost && (
                            <p className="text-xs text-white/30 truncate max-w-[140px] group-hover:text-white/40 transition-colors">
                              {lastPost.title}
                            </p>
                          )}
                        </div>
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.03] group-hover:bg-white/[0.08] transition-all duration-300">
                          <svg className="w-4 h-4 text-white/30 group-hover:text-white/60 group-hover:translate-x-0.5 transition-all duration-300" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
