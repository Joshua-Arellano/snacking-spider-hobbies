export type GalleryItem = {
  id: string;
  title: string;
  image_url: string;
  description: string | null;
  tags: string[];
  sort_order: number;
  published: boolean;
  created_at: string;
};

export type PortfolioProject = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  cover_image: string | null;
  tags: string[];
  published: boolean;
  created_at: string;
};

export type Post = {
  id: string;
  slug: string;
  title: string;
  body: string;
  cover_image: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
};

export type Testimonial = {
  id: string;
  author: string;
  quote: string;
  avatar_url: string | null;
  published: boolean;
  created_at: string;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
};

export type SiteSettings = {
  id: number;
  title: string;
  tagline: string;
  donation_note: string | null;
  contact_email: string;
  socials: Record<string, string> | null;
};
