import { Hero } from "@/components/home/hero/Hero";
import { JournalTab } from "@/components/layout/sidebar/tab/Tab";
import { Featured } from "@/components/home/featured/Featured";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";

export default function Home() {
  return (
    <>
      <JournalTab />
      <Hero />

      {/* Featured Article Section — editorial showcase, placed right after Hero */}
      <Featured />

      {/* Latest Articles */}
      {/* Category Section */}
      <ShortAbout />
    </>
  );
}