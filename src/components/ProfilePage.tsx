import { useState, useEffect, useRef } from 'react';
import { useForumStore } from '../store';

export default function ProfilePage() {
  const { currentUser, updateProfile, logout, posts } = useForumStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Check for Steam OpenID callback
    const url = new URL(window.location.href);
    const claimedId = url.searchParams.get('openid.claimed_id');
    if (claimedId) {
      const steamIdMatch = claimedId.match(/\/(\d{17})$/);
      if (steamIdMatch) {
        const steamId64 = steamIdMatch[1];
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
        // Login
        handleSteamCallback(steamId64);
      }
    }
  }, []);

  const handleSteamCallback = async (steamId64: string) => {
    const { loginWithSteam } = useForumStore.getState();
    // Use default name and avatar (will be updated when Steam API is configured)
    const name = `Player_${steamId64.slice(-6)}`;
    const avatar = `https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg`;
    await loginWithSteam(steamId64, name, avatar);
  };

  const loginViaSteam = () => {
    const returnUrl = window.location.origin + window.location.pathname;
    const steamOpenIdUrl = 'https://steamcommunity.com/openid/login';
    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': returnUrl,
      'openid.realm': window.location.origin,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select'
    });
    window.location.href = `${steamOpenIdUrl}?${params.toString()}`;
  };

  const handleStartEdit = () => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditBio(currentUser.bio || '');
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    if (currentUser) {
      await updateProfile({ name: editName, bio: editBio });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentUser) {
      const reader = new FileReader();
      reader.onload = async () => {
        await updateProfile({ avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentUser) {
      const reader = new FileReader();
      reader.onload = async () => {
        await updateProfile({ banner: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const getRoleBadge = (role: string) => {
    const roles: Record<string, { name: string; color: string }> = {
      owner: { name: 'Владелец', color: 'from-amber-500 to-red-500' },
      admin: { name: 'Администратор', color: 'from-red-500 to-pink-500' },
      moderator: { name: 'Модератор', color: 'from-blue-500 to-cyan-500' },
      user: { name: 'Игрок', color: 'from-green-500 to-emerald-500' },
      guest: { name: 'Гость', color: 'from-gray-500 to-gray-600' }
    };
    return roles[role] || roles.guest;
  };

  // User stats
  const userPosts = currentUser ? posts.filter(p => p.authorId === currentUser.steamId64) : [];
  const userReplies = currentUser ? posts.reduce((acc, p) => {
    return acc + (p.replies?.filter(r => r.authorId === currentUser.steamId64)?.length || 0);
  }, 0) : 0;
  const totalLikes = userPosts.reduce((acc, p) => acc + (p.likes || 0), 0);

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto animate-fade-in">
        <div className="glass-strong rounded-2xl p-12 text-center relative overflow-hidden">
          {/* Decorative background */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
          
          <div className="relative">
            <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-white/20 to-white/5 flex items-center justify-center border border-white/20">
              <svg className="w-12 h-12 text-white/40" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
            
            <h1 className="text-3xl font-bold mb-3 text-gradient">Добро пожаловать</h1>
            <p className="text-white/60 mb-8">Войдите через Steam чтобы получить доступ к форуму</p>
            
            <button
              onClick={loginViaSteam}
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#171a21] hover:bg-[#1b2838] rounded-xl font-medium transition-all duration-300 hover:scale-105 border border-white/10 hover:border-white/20 group"
            >
              <svg className="w-7 h-7 text-white transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15h-2v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3H13v6.95c5.05-.5 9-4.76 9-9.95 0-5.52-4.48-10-10-10z"/>
              </svg>
              <span className="text-white text-lg">Войти через Steam</span>
            </button>
            
            <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/10">
              <p className="text-sm text-white/50">
                Авторизация через Steam безопасна. Мы получаем только ваш SteamID и публичную информацию профиля.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const roleBadge = getRoleBadge(currentUser.role);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Banner */}
      <div className="relative h-48 rounded-2xl overflow-hidden group">
        {currentUser.banner ? (
          currentUser.banner.startsWith('data:video') ? (
            <video 
              src={currentUser.banner} 
              autoPlay 
              loop 
              muted 
              className="w-full h-full object-cover"
            />
          ) : (
            <img 
              src={currentUser.banner} 
              alt="Banner" 
              className="w-full h-full object-cover"
            />
          )
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-white/10 via-white/5 to-transparent">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_70%)]"></div>
          </div>
        )}
        
        {/* Banner change button - ALWAYS VISIBLE */}
        <input
          ref={bannerInputRef}
          type="file"
          accept="image/*,image/gif,video/*"
          onChange={handleBannerChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => bannerInputRef.current?.click()}
          className="absolute top-4 right-4 p-3 bg-black/50 hover:bg-black/70 backdrop-blur-sm rounded-xl transition-all duration-300 hover:scale-110 border border-white/20"
        >
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
        
        {/* Avatar */}
        <div className="absolute -bottom-12 left-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-[#0a0a0a] bg-gradient-to-br from-white/20 to-white/5">
              {currentUser.avatar ? (
                currentUser.avatar.startsWith('data:video') ? (
                  <video 
                    src={currentUser.avatar} 
                    autoPlay 
                    loop 
                    muted 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img 
                    src={currentUser.avatar} 
                    alt="" 
                    className="w-full h-full object-cover"
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <svg className="w-10 h-10 text-white/40" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
              )}
            </div>
            
            {/* Avatar change button */}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*,image/gif,video/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 p-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-xl transition-all duration-300 hover:scale-110 border border-white/20"
            >
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Profile info */}
      <div className="glass-strong rounded-2xl p-6 pt-16">
        <div className="flex items-start justify-between mb-6">
          <div>
            {isEditing ? (
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="text-2xl font-bold bg-white/5 border border-white/20 rounded-lg px-3 py-1 focus:outline-none focus:border-white/40 text-white"
              />
            ) : (
              <h1 className="text-2xl font-bold text-white">{currentUser.name}</h1>
            )}
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-3 py-1 rounded-lg text-sm font-medium bg-gradient-to-r ${roleBadge.color} text-white`}>
                {roleBadge.name}
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mb-6">
          <label className="text-sm text-white/50 block mb-2">О себе</label>
          {isEditing ? (
            <textarea
              value={editBio}
              onChange={e => setEditBio(e.target.value)}
              placeholder="Расскажите о себе..."
              className="w-full h-24 px-4 py-3 bg-white/5 border border-white/20 rounded-xl resize-none focus:outline-none focus:border-white/40 text-white"
            />
          ) : (
            <p className="text-white/70">{currentUser.bio || 'Нет описания'}</p>
          )}
        </div>

        {/* Steam info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-xs text-white/40 mb-1">SteamID64</p>
            <p className="font-mono text-white/80">{currentUser.steamId64}</p>
          </div>
          <div className="p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-xs text-white/40 mb-1">SteamID32</p>
            <p className="font-mono text-white/80">{currentUser.steamId32}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-2xl font-bold text-white">{userPosts.length}</p>
            <p className="text-sm text-white/50">Тем</p>
          </div>
          <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-2xl font-bold text-white">{userReplies}</p>
            <p className="text-sm text-white/50">Ответов</p>
          </div>
          <div className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
            <p className="text-2xl font-bold text-white">{totalLikes}</p>
            <p className="text-sm text-white/50">Лайков</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap gap-3">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleSave}
                className="px-6 py-2.5 bg-white text-black rounded-xl font-medium hover:bg-white/90 transition-all duration-300 hover:scale-105"
              >
                Сохранить
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 hover:scale-105 text-white"
              >
                Отмена
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleStartEdit}
                className="px-6 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-2 text-white"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Редактировать
              </button>
              <a
                href={`https://steamcommunity.com/profiles/${currentUser.steamId64}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 bg-[#171a21] hover:bg-[#1b2838] rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-2 text-white"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15h-2v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3l-.5 3H13v6.95c5.05-.5 9-4.76 9-9.95 0-5.52-4.48-10-10-10z"/>
                </svg>
                Steam профиль
              </a>
              <button
                type="button"
                onClick={logout}
                className="px-6 py-2.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-xl transition-all duration-300 hover:scale-105 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Выйти
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
