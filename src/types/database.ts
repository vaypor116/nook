export type NookRole = "owner" | "editor" | "contributor" | "viewer";
export type NookMemberStatus = "active" | "pending";
export type ContributionType = "photo" | "video" | "voice" | "text";
export type JointPostLayout = "auto_collage" | "story_strip" | "editorial";
export type ReactionType = "love" | "warm" | "spark";

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  created_at: string;
  updated_at: string;
}

export interface Nook {
  id: string;
  slug: string;
  name: string;
  description: string;
  cover_url: string | null;
  emoji: string;
  vibe: string;
  interest_tags: string[];
  city: string | null;
  country: string | null;
  is_public: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface NookMember {
  id: string;
  nook_id: string;
  user_id: string;
  role: NookRole;
  status: NookMemberStatus;
  joined_at: string;
}

export interface Invite {
  id: string;
  nook_id: string;
  code: string;
  role: NookRole;
  created_by: string;
  max_uses: number | null;
  uses_count: number;
  expires_at: string | null;
  created_at: string;
}

export interface Contribution {
  id: string;
  nook_id: string;
  author_id: string;
  type: ContributionType;
  media_url: string | null;
  thumbnail_url: string | null;
  text_content: string | null;
  duration_sec: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface JointPost {
  id: string;
  nook_id: string;
  published_by: string;
  title: string | null;
  caption: string | null;
  layout_type: JointPostLayout;
  published_at: string;
}

export interface JointPostItem {
  id: string;
  post_id: string;
  contribution_id: string;
  position: number;
  span_hint: string | null;
}

export interface ReactionSummary {
  post_id: string;
  total_count: number;
  viewer_has_reacted: boolean;
  viewer_reaction_type: ReactionType | null;
}

export interface InvitePreview {
  invite_id: string;
  nook_id: string;
  nook_name: string;
  nook_description: string;
  nook_emoji: string;
  nook_vibe: string;
  nook_cover_url: string | null;
  is_public: boolean;
  member_count: number;
  granted_role: NookRole;
  inviter_name: string;
  is_valid: boolean;
}
