import { create } from 'zustand';
import { Category, Channel, Post, User, Role, Label, Notification } from './types';

const API_URL = '';

interface ForumStore {
  categories: Category[];
  channels: Channel[];
  posts: Post[];
  users: Record<string, User>;
  roles: Role[];
  labels: Label[];
  currentUser: User | null;
  notifications: Notification[];
  onlineCount: number;
  isLoading: boolean;
  
  // Data loading
  loadData: () => Promise<void>;
  
  // Online tracking
  updateOnline: () => Promise<void>;
  
  // Auth
  loginWithSteam: (steamId64: string, name: string, avatar: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  
  // Categories
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  
  // Channels
  addChannel: (channel: Omit<Channel, 'id'>) => Promise<void>;
  deleteChannel: (id: string) => Promise<void>;
  
  // Posts
  addPost: (post: Omit<Post, 'id' | 'createdAt'>) => Promise<void>;
  updatePost: (id: string, data: Partial<Post>) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  addView: (postId: string) => Promise<void>;
  
  // Replies
  addReply: (postId: string, reply: any) => Promise<void>;
  deleteReply: (postId: string, replyId: string) => Promise<void>;
  toggleReplyLike: (postId: string, replyId: string) => Promise<void>;
  setReplyLabel: (postId: string, replyId: string, label: any) => Promise<void>;
  
  // Users & Roles
  setUserRole: (steamId: string, role: string) => Promise<void>;
  addRole: (role: Omit<Role, 'id'>) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;
  
  // Labels
  addLabel: (label: Omit<Label, 'id'>) => Promise<void>;
  deleteLabel: (id: string) => Promise<void>;
  
  // Notifications
  loadNotifications: () => Promise<void>;
  markAllRead: () => Promise<void>;
  
  // Utils
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
}

const OWNER_STEAM_IDS = ['76561199556222968', '76561198850783312'];

export const useForumStore = create<ForumStore>((set, get) => ({
  categories: [],
  channels: [],
  posts: [],
  users: {},
  roles: [],
  labels: [],
  currentUser: null,
  notifications: [],
  onlineCount: 0,
  isLoading: true,
  
  loadData: async () => {
    try {
      const res = await fetch(`${API_URL}/api/data`);
      const data = await res.json();
      set({
        categories: data.categories || [],
        channels: data.channels || [],
        posts: data.posts || [],
        users: data.users || {},
        roles: data.roles || [],
        labels: data.labels || [],
        onlineCount: data.onlineCount || 0,
        isLoading: false
      });
      
      // Restore session
      const savedSteamId = localStorage.getItem('lostRP_session_steam');
      if (savedSteamId && data.users[savedSteamId]) {
        set({ currentUser: data.users[savedSteamId] });
        get().loadNotifications();
      }
    } catch (e) {
      console.error('Failed to load data:', e);
      set({ isLoading: false });
    }
  },
  
  updateOnline: async () => {
    try {
      const user = get().currentUser;
      const sessionId = localStorage.getItem('lostRP_session_id') || `guest_${Date.now()}`;
      if (!localStorage.getItem('lostRP_session_id')) {
        localStorage.setItem('lostRP_session_id', sessionId);
      }
      
      const res = await fetch(`${API_URL}/api/online`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          odSteamI: user?.steamId64,
          odSesssiI: sessionId
        })
      });
      const data = await res.json();
      set({ onlineCount: data.onlineCount });
    } catch (e) {
      console.error('Failed to update online:', e);
    }
  },
  
  loginWithSteam: async (steamId64: string, name: string, avatar: string) => {
    const steamId32 = (BigInt(steamId64) - BigInt('76561197960265728')).toString();
    const role = OWNER_STEAM_IDS.includes(steamId64) ? 'owner' : 'user';
    
    try {
      const res = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          steamId64,
          steamId32,
          steamId: steamId64,
          name,
          avatar,
          role,
          bio: '',
          banner: ''
        })
      });
      const user = await res.json();
      
      set({ currentUser: user });
      localStorage.setItem('lostRP_session_steam', steamId64);
      
      // Welcome notification (only once)
      const welcomed = localStorage.getItem('lostRP_welcomed') || '';
      if (!welcomed.includes(steamId64)) {
        await fetch(`${API_URL}/api/notifications/${steamId64}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'welcome',
            title: role === 'owner' ? 'Добро пожаловать, Владелец!' : 'Добро пожаловать на LostRP!',
            message: role === 'owner' ? 'Вам доступны все функции управления форумом.' : 'Вы успешно авторизовались через Steam.',
            read: false
          })
        });
        localStorage.setItem('lostRP_welcomed', welcomed + steamId64 + ',');
      }
      
      get().loadNotifications();
    } catch (e) {
      console.error('Failed to login:', e);
    }
  },
  
  logout: () => {
    localStorage.removeItem('lostRP_session_steam');
    set({ currentUser: null, notifications: [] });
  },
  
  updateProfile: async (data: Partial<User>) => {
    const user = get().currentUser;
    if (!user) return;
    
    try {
      const res = await fetch(`${API_URL}/api/users/${user.steamId64}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const updatedUser = await res.json();
      set({ currentUser: updatedUser });
    } catch (e) {
      console.error('Failed to update profile:', e);
    }
  },
  
  addCategory: async (category) => {
    try {
      const res = await fetch(`${API_URL}/api/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(category)
      });
      const newCategory = await res.json();
      set(state => ({ categories: [...state.categories, newCategory] }));
    } catch (e) {
      console.error('Failed to add category:', e);
    }
  },
  
  deleteCategory: async (id) => {
    try {
      await fetch(`${API_URL}/api/categories/${id}`, { method: 'DELETE' });
      set(state => ({
        categories: state.categories.filter(c => c.id !== id),
        channels: state.channels.filter(c => c.categoryId !== id)
      }));
    } catch (e) {
      console.error('Failed to delete category:', e);
    }
  },
  
  addChannel: async (channel) => {
    try {
      const res = await fetch(`${API_URL}/api/channels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(channel)
      });
      const newChannel = await res.json();
      set(state => ({ channels: [...state.channels, newChannel] }));
    } catch (e) {
      console.error('Failed to add channel:', e);
    }
  },
  
  deleteChannel: async (id) => {
    try {
      await fetch(`${API_URL}/api/channels/${id}`, { method: 'DELETE' });
      set(state => ({
        channels: state.channels.filter(c => c.id !== id),
        posts: state.posts.filter(p => p.channelId !== id)
      }));
    } catch (e) {
      console.error('Failed to delete channel:', e);
    }
  },
  
  addPost: async (post) => {
    try {
      console.log('Creating post...', post.title);
      const res = await fetch(`${API_URL}/api/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(post)
      });
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      
      const newPost = await res.json();
      console.log('Post created:', newPost.id);
      set(state => ({ posts: [...state.posts, newPost] }));
    } catch (e) {
      console.error('Failed to add post:', e);
      throw e; // Re-throw to handle in component
    }
  },
  
  updatePost: async (id, data) => {
    try {
      const res = await fetch(`${API_URL}/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const updatedPost = await res.json();
      set(state => ({
        posts: state.posts.map(p => p.id === id ? updatedPost : p)
      }));
    } catch (e) {
      console.error('Failed to update post:', e);
    }
  },
  
  deletePost: async (id) => {
    try {
      await fetch(`${API_URL}/api/posts/${id}`, { method: 'DELETE' });
      set(state => ({ posts: state.posts.filter(p => p.id !== id) }));
    } catch (e) {
      console.error('Failed to delete post:', e);
    }
  },
  
  toggleLike: async (postId) => {
    const user = get().currentUser;
    if (!user) return;
    
    try {
      const res = await fetch(`${API_URL}/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ odUserI: user.steamId64 })
      });
      const data = await res.json();
      set(state => ({
        posts: state.posts.map(p => p.id === postId ? { ...p, likes: data.likes, likedBy: data.likedBy } : p)
      }));
    } catch (e) {
      console.error('Failed to toggle like:', e);
    }
  },
  
  addView: async (postId) => {
    const user = get().currentUser;
    const sessionId = localStorage.getItem('lostRP_session_id') || 'guest';
    const odUserI = user?.steamId64 || sessionId;
    
    try {
      const res = await fetch(`${API_URL}/api/posts/${postId}/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ odUserI })
      });
      const data = await res.json();
      set(state => ({
        posts: state.posts.map(p => p.id === postId ? { ...p, views: data.views } : p)
      }));
    } catch (e) {
      console.error('Failed to add view:', e);
    }
  },
  
  addReply: async (postId, reply) => {
    try {
      const res = await fetch(`${API_URL}/api/posts/${postId}/replies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reply)
      });
      const newReply = await res.json();
      set(state => ({
        posts: state.posts.map(p => {
          if (p.id === postId) {
            return { ...p, replies: [...(p.replies || []), newReply] };
          }
          return p;
        })
      }));
      
      // Notify post author
      const post = get().posts.find(p => p.id === postId);
      const user = get().currentUser;
      if (post && post.authorId && post.authorId !== user?.steamId64) {
        await fetch(`${API_URL}/api/notifications/${post.authorId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'reply',
            title: 'Новый ответ',
            message: `${user?.name || 'Кто-то'} ответил на вашу тему "${post.title}"`,
            postId,
            read: false
          })
        });
      }
    } catch (e) {
      console.error('Failed to add reply:', e);
    }
  },
  
  deleteReply: async (postId, replyId) => {
    try {
      await fetch(`${API_URL}/api/posts/${postId}/replies/${replyId}`, { method: 'DELETE' });
      set(state => ({
        posts: state.posts.map(p => {
          if (p.id === postId) {
            return { ...p, replies: (p.replies || []).filter(r => r.id !== replyId) };
          }
          return p;
        })
      }));
    } catch (e) {
      console.error('Failed to delete reply:', e);
    }
  },
  
  toggleReplyLike: async (postId, replyId) => {
    const user = get().currentUser;
    if (!user) return;
    
    try {
      const res = await fetch(`${API_URL}/api/posts/${postId}/replies/${replyId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ odUserI: user.steamId64 })
      });
      const data = await res.json();
      set(state => ({
        posts: state.posts.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              replies: (p.replies || []).map(r =>
                r.id === replyId ? { ...r, likes: data.likes, likedBy: data.likedBy } : r
              )
            };
          }
          return p;
        })
      }));
    } catch (e) {
      console.error('Failed to toggle reply like:', e);
    }
  },
  
  setReplyLabel: async (postId, replyId, label) => {
    try {
      const res = await fetch(`${API_URL}/api/posts/${postId}/replies/${replyId}/label`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label })
      });
      const updatedReply = await res.json();
      set(state => ({
        posts: state.posts.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              replies: (p.replies || []).map(r =>
                r.id === replyId ? { ...r, label: updatedReply.label } : r
              )
            };
          }
          return p;
        })
      }));
    } catch (e) {
      console.error('Failed to set reply label:', e);
    }
  },
  
  setUserRole: async (steamId, role) => {
    try {
      const res = await fetch(`${API_URL}/api/users/${steamId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      const updatedUser = await res.json();
      set(state => ({
        users: { ...state.users, [steamId]: updatedUser }
      }));
      
      // Reload data to get fresh user list
      get().loadData();
    } catch (e) {
      console.error('Failed to set user role:', e);
    }
  },
  
  addRole: async (role) => {
    try {
      const res = await fetch(`${API_URL}/api/roles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(role)
      });
      const newRole = await res.json();
      set(state => ({ roles: [...state.roles, newRole] }));
    } catch (e) {
      console.error('Failed to add role:', e);
    }
  },
  
  deleteRole: async (id) => {
    try {
      await fetch(`${API_URL}/api/roles/${id}`, { method: 'DELETE' });
      set(state => ({ roles: state.roles.filter(r => r.id !== id) }));
    } catch (e) {
      console.error('Failed to delete role:', e);
    }
  },
  
  addLabel: async (label) => {
    try {
      const res = await fetch(`${API_URL}/api/labels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(label)
      });
      const newLabel = await res.json();
      set(state => ({ labels: [...state.labels, newLabel] }));
    } catch (e) {
      console.error('Failed to add label:', e);
    }
  },
  
  deleteLabel: async (id) => {
    try {
      await fetch(`${API_URL}/api/labels/${id}`, { method: 'DELETE' });
      set(state => ({ labels: state.labels.filter(l => l.id !== id) }));
    } catch (e) {
      console.error('Failed to delete label:', e);
    }
  },
  
  loadNotifications: async () => {
    const user = get().currentUser;
    if (!user) return;
    
    try {
      const res = await fetch(`${API_URL}/api/notifications/${user.steamId64}`);
      const notifications = await res.json();
      set({ notifications });
    } catch (e) {
      console.error('Failed to load notifications:', e);
    }
  },
  
  markAllRead: async () => {
    const user = get().currentUser;
    if (!user) return;
    
    try {
      await fetch(`${API_URL}/api/notifications/${user.steamId64}/read`, { method: 'PUT' });
      set(state => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
      }));
    } catch (e) {
      console.error('Failed to mark notifications as read:', e);
    }
  },
  
  hasPermission: (permission: string) => {
    const user = get().currentUser;
    if (!user) return false;
    
    const role = get().roles.find(r => r.id === user.role);
    if (!role) return false;
    
    return role.permissions.includes('all') || role.permissions.includes(permission);
  },
  
  isAdmin: () => {
    const user = get().currentUser;
    if (!user) return false;
    return ['owner', 'admin', 'moderator'].includes(user.role);
  }
}));
