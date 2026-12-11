import data from "@/lib/content/mock.json";
import type {
  Faq,
  GalleryItem,
  Post,
  PortfolioProject,
  SiteSettings,
  Testimonial,
} from "@/lib/content/types";

/** Sample content used whenever Supabase is not configured or unreachable. */
export const mockGallery = data.gallery as GalleryItem[];
export const mockPortfolio = data.portfolio as PortfolioProject[];
export const mockPosts = data.posts as Post[];
export const mockTestimonials = data.testimonials as Testimonial[];
export const mockFaqs = data.faqs as Faq[];
export const mockSettings = data.settings as SiteSettings;
