import type {
  ContributionType,
  JointPostLayout,
  ReactionType,
} from "@/types/database";

export interface AuthorLite {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

export interface ContributionView {
  id: string;
  nook_id: string;
  author_id: string;
  type: ContributionType;
  text_content: string | null;
  duration_sec: number | null;
  created_at: string;
  mediaUrl: string | null;
  mediaPath: string | null;
  author: AuthorLite;
}

export interface PostView {
  id: string;
  nook_id: string;
  title: string | null;
  caption: string | null;
  layout_type: JointPostLayout;
  published_at: string;
  nook: { id: string; name: string; emoji: string; is_public: boolean };
  items: ContributionView[];
  credits: AuthorLite[];
  lanternCount: number;
  viewerHasLit: boolean;
  viewerReaction: ReactionType | null;
}

export interface LaneItem {
  id: string;
  name: string;
  emoji: string;
  lit: boolean;
}
