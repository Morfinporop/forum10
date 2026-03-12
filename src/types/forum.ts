export type UserRole = 'guest' | 'user' | 'moderator' | 'admin' | 'owner';

export type PostStatus = 'open' | 'closed' | 'hidden' | 'locked';

export interface User {
  id: string;
  steamId64: string;
  steamId32: string;
  steamId: string; // alias for steamId64
  username: string;
  avatar: string;
  banner: string;
  role: UserRole;
  reputation: number;
  postsCount: number;
  repliesCount: number;
  joinedAt: string;
  lastOnline: string;
  bio?: string;
  profileUrl?: string;
  hasSeenWelcome?: boolean; // чтобы не показывать приветствие повторно
}

export interface ReplyMark {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Notification {
  id: string;
  type: 'reply' | 'like' | 'mention' | 'system';
  title: string;
  message: string;
  link?: {
    channelId: string;
    postId: string;
  };
  read: boolean;
  createdAt: string;
}

export interface UserActivity {
  date: string;
  posts: number;
  replies: number;
  likes: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  channels: Channel[];
  createdAt: string;
  order: number;
}

export interface Channel {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  posts: Post[];
  createdAt: string;
  order: number;
}

export interface Post {
  id: string;
  channelId: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: UserRole;
  media: MediaFile[];
  likedBy: string[];
  viewedBy: string[];
  replies: Reply[];
  isPinned: boolean;
  isClosed: boolean;
  isHidden: boolean;
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Reply {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: UserRole;
  media: MediaFile[];
  likedBy: string[];
  mark?: ReplyMark;
  createdAt: string;
}

export interface MediaFile {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
}

export interface ForumStats {
  totalPosts: number;
  totalReplies: number;
  totalMembers: number;
  onlineMembers: number;
}

export interface ForumSettings {
  replyMarks: ReplyMark[];
}

export interface NavigationState {
  page: 'home' | 'channel' | 'post' | 'policy' | 'terms' | 'about' | 'profile' | 'admin';
  channelId?: string;
  postId?: string;
  categoryId?: string;
}
