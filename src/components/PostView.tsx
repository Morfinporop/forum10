import { useState, useEffect, useRef } from 'react';
import { useForumStore } from '../store';
import VideoPlayer from './VideoPlayer';

interface PostViewProps {
  postId: string;
  onBack: () => void;
}

export default function PostView({ postId, onBack }: PostViewProps) {
  const { 
    posts, currentUser, labels, isAdmin, users,
    addView, toggleLike, addReply, deleteReply, toggleReplyLike, 
    setReplyLabel, updatePost, deletePost
  } = useForumStore();
  
  const [replyText, setReplyText] = useState('');
  const [replyMedia, setReplyMedia] = useState<string[]>([]);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [replyToName, setReplyToName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLabelMenu, setShowLabelMenu] = useState<string | null>(null);
  const [mediaViewer, setMediaViewer] = useState<string | null>(null);
  const labelMenuRef = useRef<HTMLDivElement>(null);
  const replyInputRef = useRef<HTMLTextAreaElement>(null);

  const post = posts.find(p => p.id === postId);

  useEffect(() => {
    if (post) {
      addView(postId);
    }
  }, [postId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (labelMenuRef.current && !labelMenuRef.current.contains(e.target as Node)) {
        setShowLabelMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!post) {
    return (
      <div className="glass rounded-2xl p-8 text-center animate-fade-in">
        <p className="text-white/60">Тема не найдена</p>
        <button onClick={onBack} className="mt-4 text-white/80 hover:text-white transition-colors">
          Вернуться
        </button>
      </div>
    );
  }

  const handleReplyToReply = (replyId: string, authorName: string) => {
    setReplyToId(replyId);
    setReplyToName(authorName);
    replyInputRef.current?.focus();
  };

  const cancelReplyTo = () => {
    setReplyToId(null);
    setReplyToName(null);
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim() || !currentUser || isSubmitting) return;
    
    setIsSubmitting(true);
    await addReply(postId, {
      content: replyText,
      authorId: currentUser.steamId64,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      authorRole: currentUser.role,
      media: replyMedia,
      likes: 0,
      likedBy: [],
      replyToId: replyToId,
      replyToName: replyToName
    });
    setReplyText('');
    setReplyMedia([]);
    setReplyToId(null);
    setReplyToName(null);
    setIsSubmitting(false);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setReplyMedia(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const isLiked = post.likedBy?.includes(currentUser?.steamId64 || '');
  const canReply = currentUser && !post.isLocked && !post.isClosed;
  const adminUser = isAdmin();

  const handleDownload = async (url: string, filename: string) => {
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Download error:', err);
      window.open(url, '_blank');
    }
  };

  // Get author info from users store (for updated avatar/name)
  const getAuthorInfo = (authorId: string, fallbackName: string, fallbackAvatar?: string) => {
    const user = users[authorId];
    return {
      name: user?.name || fallbackName,
      avatar: user?.avatar || fallbackAvatar || 'https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg'
    };
  };

  const postAuthor = getAuthorInfo(post.authorId, post.authorName, post.authorAvatar);

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-white/10 transition-all hover:scale-110"
          >
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
            </svg>
          </button>
          <div>
            <h1 className="text-xl font-bold">{post.title}</h1>
            {post.isPinned && (
              <span className="text-xs text-amber-400 flex items-center gap-1 mt-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5v6l1 1 1-1v-6h5v-2l-2-2z"/>
                </svg>
                Закреплено
              </span>
            )}
          </div>
        </div>

        {/* Admin controls */}
        {adminUser && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => updatePost(postId, { isPinned: !post.isPinned })}
              className={`p-2 rounded-lg transition-all hover:scale-110 ${post.isPinned ? 'bg-amber-500/20 text-amber-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Закрепить"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5v6l1 1 1-1v-6h5v-2l-2-2z"/>
              </svg>
            </button>
            <button
              onClick={() => updatePost(postId, { isLocked: !post.isLocked })}
              className={`p-2 rounded-lg transition-all hover:scale-110 ${post.isLocked ? 'bg-orange-500/20 text-orange-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Запретить ответы"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
              </svg>
            </button>
            <button
              onClick={() => updatePost(postId, { isClosed: !post.isClosed })}
              className={`p-2 rounded-lg transition-all hover:scale-110 ${post.isClosed ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Закрыть тему"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>
              </svg>
            </button>
            <button
              onClick={() => updatePost(postId, { isHidden: !post.isHidden })}
              className={`p-2 rounded-lg transition-all hover:scale-110 ${post.isHidden ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Скрыть"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
              </svg>
            </button>
            <button
              onClick={() => { deletePost(postId); onBack(); }}
              className="p-2 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-all hover:scale-110"
              title="Удалить"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Post content */}
      <div className="glass rounded-2xl p-6">
        <div className="flex gap-4">
          <img
            src={postAuthor.avatar}
            alt=""
            className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/10"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="font-semibold text-lg">{postAuthor.name}</span>
              <span className="text-white/40 text-sm">
                {new Date(post.createdAt).toLocaleString('ru-RU')}
              </span>
            </div>
            <p className="text-white/80 whitespace-pre-wrap text-base leading-relaxed">{post.content}</p>

            {/* Media */}
            {post.media && post.media.length > 0 && (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {post.media.map((m, i) => (
                  <div key={i} className="relative group rounded-xl overflow-hidden">
                    {m.startsWith('data:video') || m.includes('.mp4') ? (
                      <VideoPlayer src={m} />
                    ) : (
                      <>
                        <img
                          src={m}
                          alt=""
                          className="rounded-xl w-full h-48 object-cover cursor-pointer hover:scale-105 transition-transform duration-300"
                          onClick={() => setMediaViewer(m)}
                        />
                        <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDownload(m, `LostRP_image_${i}.jpg`)}
                            className="p-2 glass rounded-lg hover:bg-white/20 transition-colors"
                          >
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                            </svg>
                          </button>
                        </div>
                        <span className="watermark">LostRP</span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/10">
              <button
                onClick={() => currentUser && toggleLike(postId)}
                disabled={!currentUser}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-105 ${
                  isLiked ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-white/60'
                }`}
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                <span>{post.likes || 0}</span>
              </button>
              <div className="flex items-center gap-2 text-white/40">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                </svg>
                <span>{post.views || 0}</span>
              </div>
              <div className="flex items-center gap-2 text-white/40">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z"/>
                </svg>
                <span>{post.replies?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reply form - always on top */}
      {canReply && (
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Написать ответ</h3>
            {replyToName && (
              <div className="flex items-center gap-2 px-3 py-1 bg-white/10 rounded-lg">
                <span className="text-sm text-white/60">Ответ для</span>
                <span className="text-sm font-medium">{replyToName}</span>
                <button onClick={cancelReplyTo} className="text-white/40 hover:text-white">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>
            )}
          </div>
          <textarea
            ref={replyInputRef}
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            placeholder="Ваш ответ..."
            className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-white/40 resize-none focus:outline-none focus:border-white/30 transition-all"
          />
          
          {/* Media preview */}
          {replyMedia.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {replyMedia.map((m, i) => (
                <div key={i} className="relative group">
                  {m.startsWith('data:video') ? (
                    <video src={m} className="w-20 h-20 rounded-lg object-cover" />
                  ) : (
                    <img src={m} alt="" className="w-20 h-20 rounded-lg object-cover" />
                  )}
                  <button
                    onClick={() => setReplyMedia(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                  >
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-3">
            <label className="cursor-pointer p-2 rounded-lg hover:bg-white/10 transition-all hover:scale-110">
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleMediaUpload}
                className="hidden"
              />
              <svg className="w-5 h-5 text-white/60" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
              </svg>
            </label>
            <button
              onClick={handleSubmitReply}
              disabled={!replyText.trim() || isSubmitting}
              className="px-5 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 flex items-center gap-2"
            >
              {isSubmitting && (
                <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
              )}
              {isSubmitting ? 'Отправка...' : 'Отправить'}
            </button>
          </div>
        </div>
      )}

      {post.isLocked && !post.isClosed && (
        <div className="glass rounded-xl p-4 text-center text-orange-400 flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
          </svg>
          Ответы в этой теме запрещены
        </div>
      )}

      {/* Replies */}
      <div className="space-y-3">
        <h3 className="font-semibold text-white/80 text-lg">Ответы ({post.replies?.length || 0})</h3>
        
        {(!post.replies || post.replies.length === 0) ? (
          <div className="glass rounded-xl p-8 text-center text-white/40">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21 6h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1zm-4 6V3c0-.55-.45-1-1-1H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1z"/>
            </svg>
            Пока нет ответов. Будьте первым!
          </div>
        ) : (
          post.replies.map(reply => {
            const replyLiked = reply.likedBy?.includes(currentUser?.steamId64 || '');
            const canDelete = adminUser || reply.authorId === currentUser?.steamId64;
            const replyAuthor = getAuthorInfo(reply.authorId, reply.authorName, reply.authorAvatar);

            return (
              <div key={reply.id} className={`glass rounded-xl p-4 transition-all hover:border-white/15 ${reply.replyToId ? 'ml-8 border-l-2 border-white/10' : ''}`}>
                <div className="flex gap-4">
                  <img
                    src={replyAuthor.avatar}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{replyAuthor.name}</span>
                        {reply.replyToName && (
                          <span className="text-white/40 text-sm flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/>
                            </svg>
                            {reply.replyToName}
                          </span>
                        )}
                        {reply.label && (
                          <span 
                            className="px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{ backgroundColor: `${reply.label.color}20`, color: reply.label.color }}
                          >
                            {reply.label.name}
                          </span>
                        )}
                        <span className="text-white/40 text-sm">
                          {new Date(reply.createdAt).toLocaleString('ru-RU')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {/* Reply to this reply */}
                        {canReply && (
                          <button
                            onClick={() => handleReplyToReply(reply.id, reply.authorName)}
                            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white"
                            title="Ответить"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"/>
                            </svg>
                          </button>
                        )}
                        {/* Label button for admins */}
                        {adminUser && (
                          <div className="relative" ref={showLabelMenu === reply.id ? labelMenuRef : null}>
                            <button
                              onClick={() => setShowLabelMenu(showLabelMenu === reply.id ? null : reply.id)}
                              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white"
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/>
                              </svg>
                            </button>
                            {showLabelMenu === reply.id && (
                              <div className="absolute right-0 top-full mt-1 w-40 glass rounded-lg border border-white/10 overflow-hidden z-50 animate-scale-in">
                                {labels.map(label => (
                                  <button
                                    key={label.id}
                                    onClick={() => {
                                      setReplyLabel(postId, reply.id, label);
                                      setShowLabelMenu(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center gap-2"
                                  >
                                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: label.color }}></span>
                                    <span style={{ color: label.color }}>{label.name}</span>
                                  </button>
                                ))}
                                {reply.label && (
                                  <button
                                    onClick={() => {
                                      setReplyLabel(postId, reply.id, null);
                                      setShowLabelMenu(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors text-red-400"
                                  >
                                    Убрать метку
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                        {/* Delete button */}
                        {canDelete && (
                          <button
                            onClick={() => deleteReply(postId, reply.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors text-white/40 hover:text-red-400"
                          >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-white/80 whitespace-pre-wrap">{reply.content}</p>

                    {/* Media */}
                    {reply.media && reply.media.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 mt-3">
                        {reply.media.map((m, i) => (
                          <div key={i} className="relative group rounded-lg overflow-hidden">
                            {m.startsWith('data:video') || m.includes('.mp4') ? (
                              <VideoPlayer src={m} />
                            ) : (
                              <>
                                <img
                                  src={m}
                                  alt=""
                                  className="rounded-lg w-full h-32 object-cover cursor-pointer hover:scale-105 transition-transform"
                                  onClick={() => setMediaViewer(m)}
                                />
                                <span className="watermark text-xs">LostRP</span>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Like button */}
                    <button
                      onClick={() => currentUser && toggleReplyLike(postId, reply.id)}
                      disabled={!currentUser}
                      className={`flex items-center gap-2 mt-3 px-3 py-1 rounded-lg transition-all duration-200 hover:scale-105 ${
                        replyLiked ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-white/60'
                      }`}
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                      </svg>
                      <span className="text-sm">{reply.likes || 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Media viewer modal */}
      {mediaViewer && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setMediaViewer(null)}
        >
          <button
            onClick={() => setMediaViewer(null)}
            className="absolute top-4 right-4 p-3 glass rounded-xl hover:bg-white/20 transition-all hover:scale-110"
          >
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
          <img 
            src={mediaViewer} 
            alt="" 
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={e => e.stopPropagation()}
          />
          <button
            onClick={(e) => { e.stopPropagation(); handleDownload(mediaViewer, 'LostRP_image.jpg'); }}
            className="absolute bottom-4 right-4 px-5 py-2.5 glass rounded-xl hover:bg-white/20 transition-all flex items-center gap-2 hover:scale-105"
          >
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
            </svg>
            Скачать
          </button>
          <span className="absolute bottom-4 left-4 text-white/30 text-lg font-bold tracking-wider">LostRP</span>
        </div>
      )}
    </div>
  );
}
