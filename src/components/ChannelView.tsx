import { useState } from 'react';
import { useForumStore } from '../store';
import CreatePostModal from './CreatePostModal';

interface ChannelViewProps {
  channelId: string;
  onBack: () => void;
  onOpenPost: (postId: string) => void;
}

export default function ChannelView({ channelId, onBack, onOpenPost }: ChannelViewProps) {
  const { channels, posts, currentUser, users } = useForumStore();
  const [showCreatePost, setShowCreatePost] = useState(false);

  const channel = channels.find(c => c.id === channelId);
  const channelPosts = posts
    .filter(p => p.channelId === channelId && !p.isHidden)
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Get author info from users store
  const getAuthorInfo = (post: any) => {
    const user = users[post.authorId];
    return {
      name: user?.name || post.authorName || 'Неизвестный',
      avatar: user?.avatar || post.authorAvatar || ''
    };
  };

  if (!channel) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-white/60">Канал не найден</p>
        <button onClick={onBack} className="mt-4 text-white/80 hover:text-white transition-colors">
          Вернуться
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-strong rounded-2xl p-5 flex items-center justify-between relative overflow-hidden group">
        {/* Background glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/[0.02] via-transparent to-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
        
        <div className="flex items-center gap-4 relative">
          <button
            onClick={onBack}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-110 hover:-translate-x-1"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold text-gradient">{channel.name}</h1>
            <p className="text-sm text-white/50">{channel.description}</p>
          </div>
        </div>
        {currentUser && (
          <button
            onClick={() => setShowCreatePost(true)}
            className="btn-primary px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 hover:scale-105 transition-all duration-300"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Создать тему
          </button>
        )}
      </div>

      {/* Posts */}
      {channelPosts.length === 0 ? (
        <div className="glass-strong rounded-2xl p-16 text-center relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
          
          <div className="relative">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center border border-white/10">
              <svg className="w-10 h-10 text-white/30" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white/80 mb-3">Нет тем</h2>
            <p className="text-white/40">Будьте первым, кто создаст тему в этом разделе</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {channelPosts.map((post, index) => {
            const author = getAuthorInfo(post);
            
            return (
              <button
                key={post.id}
                onClick={() => !post.isClosed && onOpenPost(post.id)}
                disabled={post.isClosed}
                style={{ animationDelay: `${index * 50}ms` }}
                className={`w-full post-card glass rounded-2xl p-5 flex items-center gap-5 text-left animate-fade-in ${
                  post.isClosed 
                    ? 'opacity-60 cursor-not-allowed' 
                    : 'hover:bg-white/[0.08]'
                }`}
              >
                {/* Author avatar */}
                <div className="relative shrink-0">
                  {author.avatar ? (
                    <img
                      src={author.avatar}
                      alt=""
                      className="w-14 h-14 rounded-xl object-cover border border-white/10 transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-white/15 to-white/5 flex items-center justify-center border border-white/10">
                      <svg className="w-7 h-7 text-white/40" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </div>
                  )}
                  
                  {/* Pinned indicator */}
                  {post.isPinned && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/>
                      </svg>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    {post.isPinned && (
                      <span className="px-2.5 py-1 bg-amber-500/15 text-amber-400 text-xs rounded-lg font-medium flex items-center gap-1.5 border border-amber-500/20">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/>
                        </svg>
                        Закреплено
                      </span>
                    )}
                    {post.isClosed && (
                      <span className="px-2.5 py-1 bg-red-500/15 text-red-400 text-xs rounded-lg font-medium border border-red-500/20">
                        Закрыто
                      </span>
                    )}
                    {post.isLocked && (
                      <span className="px-2.5 py-1 bg-orange-500/15 text-orange-400 text-xs rounded-lg font-medium border border-orange-500/20">
                        Ответы запрещены
                      </span>
                    )}
                    <h3 className="font-semibold text-white/90 truncate">{post.title}</h3>
                  </div>
                  <p className="text-sm text-white/50 truncate mb-2">{post.content}</p>
                  <div className="flex items-center gap-2 text-xs text-white/40">
                    <span className="font-medium text-white/60">{author.name}</span>
                    <span className="w-1 h-1 rounded-full bg-white/20"></span>
                    <span>{new Date(post.createdAt).toLocaleDateString('ru-RU')}</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-5 text-sm text-white/40 shrink-0">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
                    <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z"/>
                    </svg>
                    <span>{post.replies?.length || 0}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
                    <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                    </svg>
                    <span>{post.views || 0}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
                    <svg className="w-4 h-4 text-red-400/70" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                    <span>{post.likes || 0}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Create post modal */}
      {showCreatePost && (
        <CreatePostModal
          channelId={channelId}
          onClose={() => setShowCreatePost(false)}
        />
      )}
    </div>
  );
}
