export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Channel {
  id: string;
  categoryId: string;
  name: string;
  description: string;
}

export interface Reply {
  id: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  createdAt: string;
  likes: number;
  likedBy: string[];
  media?: string[];
  label?: Label | null;
  replyToId?: string | null;
  replyToName?: string | null;
}

export interface Post {
  id: string;
  channelId: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  createdAt: string;
  likes: number;
  likedBy: string[];
  views: number;
  viewedBy: string[];
  media?: string[];
  replies: Reply[];
  isPinned?: boolean;
  isClosed?: boolean;
  isHidden?: boolean;
  isLocked?: boolean;
}

export interface User {
  steamId: string;
  steamId32: string;
  steamId64: string;
  name: string;
  avatar: string;
  banner?: string;
  bio?: string;
  role: string;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  color: string;
  icon: string;
  permissions: string[];
  priority: number;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  postId?: string;
  read: boolean;
  createdAt: string;
}
