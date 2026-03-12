import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Category, Channel, Post, Reply, ForumStats, User, Notification, ReplyMark, ForumSettings } from '../types/forum';

// =========================================================
// КОНСТАНТЫ
// =========================================================

// Владелец форума — этот SteamID64 всегда получает роль owner
const OWNER_STEAM_ID = '76561199556222968';

// Конвертация SteamID64 → SteamID32
function steamId64toSteamId32(steamId64: string): string {
  try {
    const id64 = BigInt(steamId64);
    const base = BigInt('76561197960265728');
    const id32 = id64 - base;
    return id32.toString();
  } catch {
    return '0';
  }
}

// =========================================================
// ОНЛАЙН ТРЕКИНГ
// =========================================================
const ONLINE_TIMEOUT = 60000;

const getGuestId = (): string => {
  if (typeof window === 'undefined') return 'guest_server';
  let guestId = localStorage.getItem('lostRP_guestId');
  if (!guestId) {
    guestId = 'guest_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('lostRP_guestId', guestId);
  }
  return guestId;
};

const updateOnlineStatus = (): void => {
  if (typeof window === 'undefined') return;
  const visitorId = getGuestId();
  const now = Date.now();
  const onlineData = JSON.parse(localStorage.getItem('lostRP_online') || '{}');
  onlineData[visitorId] = now;
  Object.keys(onlineData).forEach(id => {
    if (now - onlineData[id] > ONLINE_TIMEOUT) delete onlineData[id];
  });
  localStorage.setItem('lostRP_online', JSON.stringify(onlineData));
};

const getOnlineCount = (): number => {
  if (typeof window === 'undefined') return 0;
  const now = Date.now();
  const onlineData = JSON.parse(localStorage.getItem('lostRP_online') || '{}');
  let count = 0;
  Object.keys(onlineData).forEach(id => {
    if (now - onlineData[id] <= ONLINE_TIMEOUT) count++;
  });
  return count;
};

if (typeof window !== 'undefined') {
  updateOnlineStatus();
  setInterval(updateOnlineStatus, 30000);
}

// =========================================================
// ХРАНИЛИЩЕ ПОЛЬЗОВАТЕЛЕЙ (по SteamID — персистентное)
// =========================================================
const USERS_KEY = 'lostRP_users';

const loadUsers = (): Record<string, User> => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
};

const saveUser = (user: User): void => {
  const users = loadUsers();
  users[user.steamId64] = user;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const loadUser = (steamId64: string): User | null => {
  const users = loadUsers();
  return users[steamId64] || null;
};

// Хранилище "показано ли приветствие" по SteamID
const WELCOME_KEY = 'lostRP_welcomed';
const hasSeenWelcome = (steamId64: string): boolean => {
  try {
    const list: string[] = JSON.parse(localStorage.getItem(WELCOME_KEY) || '[]');
    return list.includes(steamId64);
  } catch {
    return false;
  }
};
const markWelcomeSeen = (steamId64: string): void => {
  try {
    const list: string[] = JSON.parse(localStorage.getItem(WELCOME_KEY) || '[]');
    if (!list.includes(steamId64)) {
      list.push(steamId64);
      localStorage.setItem(WELCOME_KEY, JSON.stringify(list));
    }
  } catch {}
};

// =========================================================
// ДЕФОЛТНЫЕ МЕТКИ
// =========================================================
const DEFAULT_REPLY_MARKS: ReplyMark[] = [
  { id: 'approved', name: 'Одобрено', color: 'green', icon: 'check-circle-bold' },
  { id: 'rejected', name: 'Отклонено', color: 'red', icon: 'x-circle-bold' },
  { id: 'pending', name: 'На рассмотрении', color: 'yellow', icon: 'clock-bold' },
  { id: 'helpful', name: 'Полезный ответ', color: 'blue', icon: 'star-bold' },
];

// =========================================================
// STORE ИНТЕРФЕЙС
// =========================================================
interface ForumState {
  categories: Category[];
  stats: ForumStats;
  currentUser: User | null;
  notifications: Notification[];
  settings: ForumSettings;
  guestId: string;

  // Auth
  loginWithSteam: (steamId64: string, steamData?: { username?: string; avatar?: string }) => void;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;

  // Notifications
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Settings
  addReplyMark: (mark: Omit<ReplyMark, 'id'>) => void;
  removeReplyMark: (markId: string) => void;

  refreshOnlineCount: () => void;

  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'channels' | 'order'>) => void;
  deleteCategory: (categoryId: string) => void;
  updateCategory: (categoryId: string, data: Partial<Category>) => void;

  addChannel: (categoryId: string, channel: Omit<Channel, 'id' | 'createdAt' | 'posts' | 'order' | 'categoryId'>) => void;
  deleteChannel: (categoryId: string, channelId: string) => void;

  addPost: (channelId: string, post: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'replies' | 'likedBy' | 'viewedBy' | 'isPinned' | 'isClosed' | 'isHidden' | 'isLocked' | 'channelId'>) => void;
  deletePost: (channelId: string, postId: string) => void;
  updatePost: (channelId: string, postId: string, data: Partial<Post>) => void;
  togglePostLike: (channelId: string, postId: string) => void;
  addPostView: (channelId: string, postId: string) => void;
  togglePinPost: (channelId: string, postId: string) => void;
  toggleClosePost: (channelId: string, postId: string) => void;
  toggleHidePost: (channelId: string, postId: string) => void;
  toggleLockPost: (channelId: string, postId: string) => void;

  addReply: (channelId: string, postId: string, reply: Omit<Reply, 'id' | 'createdAt' | 'likedBy' | 'postId'>) => void;
  deleteReply: (channelId: string, postId: string, replyId: string) => void;
  toggleReplyLike: (channelId: string, postId: string, replyId: string) => void;
  setReplyMark: (channelId: string, postId: string, replyId: string, mark: ReplyMark | undefined) => void;

  getChannel: (channelId: string) => Channel | undefined;
  getPost: (channelId: string, postId: string) => Post | undefined;
  getCategory: (categoryId: string) => Category | undefined;
  getCategoryByChannelId: (channelId: string) => Category | undefined;
}

// =========================================================
// STORE
// =========================================================
export const useForumStore = create<ForumState>()(
  persist(
    (set, get) => ({
      categories: [],
      stats: {
        totalPosts: 0,
        totalReplies: 0,
        totalMembers: 0,
        onlineMembers: getOnlineCount(),
      },
      currentUser: null,
      notifications: [],
      settings: {
        replyMarks: DEFAULT_REPLY_MARKS,
      },
      guestId: getGuestId(),

      // =========================================================
      // АВТОРИЗАЦИЯ ЧЕРЕЗ STEAM
      // steamId64 — настоящий SteamID64 от Steam OpenID
      // steamData — дополнительные данные (имя, аватар) если есть
      // =========================================================
      loginWithSteam: (steamId64: string, steamData?: { username?: string; avatar?: string }) => {
        const steamId32 = steamId64toSteamId32(steamId64);
        const isOwner = steamId64 === OWNER_STEAM_ID;

        // Загружаем сохранённого пользователя по SteamID64
        const existingUser = loadUser(steamId64);

        let user: User;

        if (existingUser) {
          // Пользователь уже существует — обновляем только lastOnline и роль если владелец
          user = {
            ...existingUser,
            steamId64,
            steamId32,
            steamId: steamId64,
            role: isOwner ? 'owner' : existingUser.role,
            lastOnline: new Date().toISOString(),
          };
          // Обновляем аватар/имя если пришли из Steam
          if (steamData?.avatar) user.avatar = steamData.avatar;
          if (steamData?.username && user.username.startsWith('Player_')) {
            user.username = steamData.username;
          }
        } else {
          // Новый пользователь
          user = {
            id: 'user_' + steamId64,
            steamId64,
            steamId32,
            steamId: steamId64,
            username: steamData?.username || `Player_${steamId32.slice(-4)}`,
            avatar: steamData?.avatar || 'https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg',
            banner: '',
            role: isOwner ? 'owner' : 'user',
            reputation: 0,
            postsCount: 0,
            repliesCount: 0,
            joinedAt: new Date().toISOString(),
            lastOnline: new Date().toISOString(),
            bio: '',
            profileUrl: `https://steamcommunity.com/profiles/${steamId64}`,
            hasSeenWelcome: false,
          };
        }

        // Сохраняем пользователя в отдельное хранилище по SteamID
        saveUser(user);

        // Формируем уведомления
        const isFirstTime = !hasSeenWelcome(steamId64);
        const newNotifications: Notification[] = [];

        if (isFirstTime) {
          newNotifications.push({
            id: 'welcome_' + steamId64,
            type: 'system',
            title: 'Добро пожаловать на LostRP!',
            message: `Привет, ${user.username}! Рады видеть тебя на форуме.`,
            read: false,
            createdAt: new Date().toISOString(),
          });
          if (isOwner) {
            newNotifications.push({
              id: 'owner_' + steamId64,
              type: 'system',
              title: 'Статус владельца активирован',
              message: 'Ваш SteamID распознан. Вам присвоена роль Владелец форума.',
              read: false,
              createdAt: new Date().toISOString(),
            });
          }
          markWelcomeSeen(steamId64);
        }

        set((state) => ({
          currentUser: user,
          stats: {
            ...state.stats,
            totalMembers: existingUser ? state.stats.totalMembers : state.stats.totalMembers + 1,
          },
          // Добавляем только новые уведомления (не дублируем)
          notifications: [
            ...newNotifications,
            ...state.notifications.filter(n => !newNotifications.some(nn => nn.id === n.id)),
          ],
        }));
      },

      logout: () => {
        // Сохраняем профиль перед выходом
        const user = get().currentUser;
        if (user) saveUser(user);
        set({ currentUser: null });
      },

      updateProfile: (data) => {
        set((state) => {
          if (!state.currentUser) return state;
          const updated = { ...state.currentUser, ...data };
          // Сразу сохраняем в отдельное хранилище
          saveUser(updated);
          return { currentUser: updated };
        });
      },

      addNotification: (notification) => {
        const newNotif: Notification = {
          ...notification,
          id: 'notif_' + Date.now(),
          read: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          notifications: [newNotif, ...state.notifications].slice(0, 50),
        }));
      },

      markNotificationRead: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          ),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      clearNotifications: () => {
        set({ notifications: [] });
      },

      addReplyMark: (mark) => {
        const newMark: ReplyMark = { ...mark, id: 'mark_' + Date.now() };
        set((state) => ({
          settings: { ...state.settings, replyMarks: [...state.settings.replyMarks, newMark] },
        }));
      },

      removeReplyMark: (markId) => {
        set((state) => ({
          settings: {
            ...state.settings,
            replyMarks: state.settings.replyMarks.filter((m) => m.id !== markId),
          },
        }));
      },

      refreshOnlineCount: () => {
        updateOnlineStatus();
        set((state) => ({
          stats: { ...state.stats, onlineMembers: getOnlineCount() },
        }));
      },

      addCategory: (categoryData) => {
        const newCategory: Category = {
          ...categoryData,
          id: 'cat_' + Date.now(),
          channels: [],
          createdAt: new Date().toISOString(),
          order: get().categories.length,
        };
        set((state) => ({ categories: [...state.categories, newCategory] }));
      },

      deleteCategory: (categoryId) => {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== categoryId),
        }));
      },

      updateCategory: (categoryId, data) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId ? { ...c, ...data } : c
          ),
        }));
      },

      addChannel: (categoryId, channelData) => {
        const category = get().categories.find((c) => c.id === categoryId);
        const newChannel: Channel = {
          ...channelData,
          id: 'ch_' + Date.now(),
          categoryId,
          posts: [],
          createdAt: new Date().toISOString(),
          order: category?.channels.length || 0,
        };
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId ? { ...c, channels: [...c.channels, newChannel] } : c
          ),
        }));
      },

      deleteChannel: (categoryId, channelId) => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === categoryId
              ? { ...c, channels: c.channels.filter((ch) => ch.id !== channelId) }
              : c
          ),
        }));
      },

      addPost: (channelId, postData) => {
        const now = new Date().toISOString();
        const newPost: Post = {
          ...postData,
          id: 'post_' + Date.now(),
          channelId,
          likedBy: [],
          viewedBy: [],
          replies: [],
          isPinned: false,
          isClosed: false,
          isHidden: false,
          isLocked: false,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId ? { ...ch, posts: [...ch.posts, newPost] } : ch
            ),
          })),
          stats: { ...state.stats, totalPosts: state.stats.totalPosts + 1 },
          currentUser: state.currentUser
            ? { ...state.currentUser, postsCount: state.currentUser.postsCount + 1 }
            : null,
        }));
      },

      deletePost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? { ...ch, posts: ch.posts.filter((p) => p.id !== postId) }
                : ch
            ),
          })),
          stats: { ...state.stats, totalPosts: Math.max(0, state.stats.totalPosts - 1) },
        }));
      },

      updatePost: (channelId, postId, data) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, ...data, updatedAt: new Date().toISOString() } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      togglePostLike: (channelId, postId) => {
        const visitorId = get().currentUser?.id || get().guestId;
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? {
                            ...p,
                            likedBy: p.likedBy.includes(visitorId)
                              ? p.likedBy.filter((id) => id !== visitorId)
                              : [...p.likedBy, visitorId],
                          }
                        : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      addPostView: (channelId, postId) => {
        const visitorId = get().currentUser?.id || get().guestId;
        const post = get().getPost(channelId, postId);
        if (post && !post.viewedBy.includes(visitorId)) {
          set((state) => ({
            categories: state.categories.map((c) => ({
              ...c,
              channels: c.channels.map((ch) =>
                ch.id === channelId
                  ? {
                      ...ch,
                      posts: ch.posts.map((p) =>
                        p.id === postId ? { ...p, viewedBy: [...p.viewedBy, visitorId] } : p
                      ),
                    }
                  : ch
              ),
            })),
          }));
        }
      },

      togglePinPost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, isPinned: !p.isPinned } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      toggleClosePost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, isClosed: !p.isClosed } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      toggleHidePost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, isHidden: !p.isHidden } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      toggleLockPost: (channelId, postId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId ? { ...p, isLocked: !p.isLocked } : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      addReply: (channelId, postId, replyData) => {
        const newReply: Reply = {
          ...replyData,
          id: 'reply_' + Date.now(),
          postId,
          likedBy: [],
          createdAt: new Date().toISOString(),
        };

        const post = get().getPost(channelId, postId);
        const currentUser = get().currentUser;

        if (post && currentUser && post.authorId !== currentUser.id) {
          get().addNotification({
            type: 'reply',
            title: 'Новый ответ',
            message: `${currentUser.username} ответил на тему "${post.title}"`,
            link: { channelId, postId },
          });
        }

        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? { ...p, replies: [...p.replies, newReply], updatedAt: new Date().toISOString() }
                        : p
                    ),
                  }
                : ch
            ),
          })),
          stats: { ...state.stats, totalReplies: state.stats.totalReplies + 1 },
          currentUser: state.currentUser
            ? { ...state.currentUser, repliesCount: state.currentUser.repliesCount + 1 }
            : null,
        }));
      },

      deleteReply: (channelId, postId, replyId) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? { ...p, replies: p.replies.filter((r) => r.id !== replyId) }
                        : p
                    ),
                  }
                : ch
            ),
          })),
          stats: { ...state.stats, totalReplies: Math.max(0, state.stats.totalReplies - 1) },
        }));
      },

      toggleReplyLike: (channelId, postId, replyId) => {
        const visitorId = get().currentUser?.id || get().guestId;
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? {
                            ...p,
                            replies: p.replies.map((r) =>
                              r.id === replyId
                                ? {
                                    ...r,
                                    likedBy: r.likedBy.includes(visitorId)
                                      ? r.likedBy.filter((id) => id !== visitorId)
                                      : [...r.likedBy, visitorId],
                                  }
                                : r
                            ),
                          }
                        : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      setReplyMark: (channelId, postId, replyId, mark) => {
        set((state) => ({
          categories: state.categories.map((c) => ({
            ...c,
            channels: c.channels.map((ch) =>
              ch.id === channelId
                ? {
                    ...ch,
                    posts: ch.posts.map((p) =>
                      p.id === postId
                        ? {
                            ...p,
                            replies: p.replies.map((r) =>
                              r.id === replyId ? { ...r, mark } : r
                            ),
                          }
                        : p
                    ),
                  }
                : ch
            ),
          })),
        }));
      },

      getChannel: (channelId) => {
        for (const category of get().categories) {
          const channel = category.channels.find((ch) => ch.id === channelId);
          if (channel) return channel;
        }
        return undefined;
      },

      getPost: (channelId, postId) => {
        const channel = get().getChannel(channelId);
        return channel?.posts.find((p) => p.id === postId);
      },

      getCategory: (categoryId) => {
        return get().categories.find((c) => c.id === categoryId);
      },

      getCategoryByChannelId: (channelId) => {
        return get().categories.find((c) =>
          c.channels.some((ch) => ch.id === channelId)
        );
      },
    }),
    {
      name: 'lostRP-forum-storage',
      // НЕ сохраняем currentUser в persist — он загружается отдельно по SteamID
      // Сохраняем только форумные данные
      partialize: (state) => ({
        categories: state.categories,
        stats: state.stats,
        notifications: state.notifications,
        settings: state.settings,
        guestId: state.guestId,
      }),
    }
  )
);

// =========================================================
// УТИЛИТЫ ДАТ
// =========================================================
export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days < 7) return `${days} дн. назад`;

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
};

export const formatFullDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export { loadUser, saveUser };
