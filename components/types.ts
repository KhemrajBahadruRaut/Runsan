export interface Author {
  id: number;
  name: string;
  role?: string;
  image?: string | null;
}

export interface Question {
  id: number;
  author: Author;
  createdAt: string;
  category: string;
  title: string;
  description: string;
  tags: string[];
  votes: number;
  myVote: -1 | 0 | 1;
  answers: number;
  views: number;
  pinned: boolean;
  myPinned: boolean;
}

export type FeedTab = "newest" | "most-answered" | "most-voted";
