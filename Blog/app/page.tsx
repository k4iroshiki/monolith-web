import { Hero } from "@/components/home/hero/Hero";
import { JournalTab } from "@/components/layout/sidebar/tab/Tab";
import { Featured } from "@/components/home/featured/Featured";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";
import CategorySection, { FeaturedArticle } from "@/components/home/category-section/Category";
import { MOCK_FEATURED_ARTICLES } from "@/components/home/category-section/Cateogry.mock"; // path ke file data// sesuaikan path

export default function Home() {
  const articles = MOCK_FEATURED_ARTICLES;

  return (
    <>
      <JournalTab />
      <Hero />
      <Featured />
      <ShortAbout />
      <CategorySection articles={articles} />
    </>
  );
}