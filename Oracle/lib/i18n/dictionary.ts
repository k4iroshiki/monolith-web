export type OracleLocale = "id" | "en";

export const DEFAULT_ORACLE_LOCALE: OracleLocale = "id";

export interface OracleDictionary {
  nav: {
    home: string;
    articles: string;
    series: string;
    about: string;
    development: string;
    creativity: string;
    viewAllArticles: string;
    viewAllSeries: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    fallbackTitle: string;
    fallbackExcerpt: string;
    fallbackCategory: string;
    fallbackDate: string;
    fallbackReadTime: string;
    readArticle: string;
    exploreArticles: string;
    allArticles: string;
    nextLabel: string;
    browseArchive: string;
  };
  featured: {
    heading: string;
    prevAria: string;
    nextAria: string;
    readArticle: string;
  };
  series: {
    heading: string;
    allTab: string;
    developmentTab: string;
    creativityTab: string;
    viewAll: string;
    partsLabel: string;
    partLabel: string;
    startReading: string;
    viewSeries: string;
  };
  about: {
    heading: string;
    body: string;
    exploreAether: string;
    aboutOracle: string;
  };
  ruler: {
    ariaLabel: string;
    hero: string;
    featured: string;
    series: string;
    about: string;
  };
  footer: {
    tagline: string;
    visitAether: string;
    navigationHeading: string;
    topicsHeading: string;
    seriesArchive: string;
    copyrightSuffix: string;
    subtitle: string;
  };
}

export const ORACLE_DICTIONARY: Record<OracleLocale, OracleDictionary> = {
  id: {
    nav: {
      home: "Beranda",
      articles: "Artikel",
      series: "Seri",
      about: "Tentang",
      development: "Development",
      creativity: "Kreativitas",
      viewAllArticles: "Lihat semua artikel",
      viewAllSeries: "Lihat semua seri",
      openMenu: "Buka menu navigasi",
      closeMenu: "Tutup menu navigasi",
    },
    hero: {
      fallbackTitle: "Catatan dari proses membangun.",
      fallbackExcerpt:
        "Jurnal rekayasa, keputusan desain, dan catatan pribadi yang ditulis apa adanya selama proses berjalan.",
      fallbackCategory: "JURNAL",
      fallbackDate: "ARSIP",
      fallbackReadTime: "ORACLE",
      readArticle: "Baca artikel",
      exploreArticles: "Jelajahi artikel",
      allArticles: "Semua artikel",
      nextLabel: "Berikutnya:",
      browseArchive: "Lihat arsip",
    },
    featured: {
      heading: "Pilihan",
      prevAria: "Artikel pilihan sebelumnya",
      nextAria: "Artikel pilihan berikutnya",
      readArticle: "Baca artikel",
    },
    series: {
      heading: "Seri",
      allTab: "Semua",
      developmentTab: "Development",
      creativityTab: "Kreativitas",
      viewAll: "Lihat semua",
      partsLabel: "bagian",
      partLabel: "bagian",
      startReading: "Mulai baca",
      viewSeries: "Lihat seri",
    },
    about: {
      heading: "Tentang ORACLE",
      body: "Ruang publikasi pribadi Kairoshi untuk artikel teknis, catatan desain, dan kabar terbaru di luar portofolio utama.",
      exploreAether: "Kunjungi Portofolio AETHER",
      aboutOracle: "Tentang penulis",
    },
    ruler: {
      ariaLabel: "Navigasi penggaris halaman",
      hero: "Terbaru",
      featured: "Pilihan",
      series: "Seri",
      about: "Tentang",
    },
    footer: {
      tagline: "Jurnal rekayasa publik & catatan pribadi dari Kairoshi.",
      visitAether: "Kunjungi Portofolio AETHER",
      navigationHeading: "Navigasi",
      topicsHeading: "Topik & Sosial",
      seriesArchive: "Arsip Seri",
      copyrightSuffix: "Rellvasha — ORACLE / MONOLITH",
      subtitle: "Basis Pengetahuan Editorial",
    },
  },
  en: {
    nav: {
      home: "Home",
      articles: "Articles",
      series: "Series",
      about: "About",
      development: "Development",
      creativity: "Creativity",
      viewAllArticles: "View all articles",
      viewAllSeries: "View all series",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
    },
    hero: {
      fallbackTitle: "Notes from the build.",
      fallbackExcerpt:
        "Real progress, logged as it happens — engineering notes, design decisions, and personal updates.",
      fallbackCategory: "JOURNAL",
      fallbackDate: "ARCHIVE",
      fallbackReadTime: "ORACLE",
      readArticle: "Read article",
      exploreArticles: "Explore articles",
      allArticles: "All articles",
      nextLabel: "Next:",
      browseArchive: "Browse archive",
    },
    featured: {
      heading: "Featured",
      prevAria: "Previous featured article",
      nextAria: "Next featured article",
      readArticle: "Read article",
    },
    series: {
      heading: "Series",
      allTab: "All",
      developmentTab: "Development",
      creativityTab: "Creativity",
      viewAll: "View all",
      partsLabel: "parts",
      partLabel: "part",
      startReading: "Start reading",
      viewSeries: "View series",
    },
    about: {
      heading: "About ORACLE",
      body: "Kairoshi's personal publication for engineering notes, design studies, and news alongside the main portfolio.",
      exploreAether: "Explore AETHER Portfolio",
      aboutOracle: "About the author",
    },
    ruler: {
      ariaLabel: "Home sections ruler",
      hero: "Latest",
      featured: "Featured",
      series: "Series",
      about: "About",
    },
    footer: {
      tagline: "Public engineering journal & personal notes from Kairoshi.",
      visitAether: "Visit AETHER Portfolio",
      navigationHeading: "Navigation",
      topicsHeading: "Topics & Social",
      seriesArchive: "Series Archive",
      copyrightSuffix: "Rellvasha — ORACLE / MONOLITH",
      subtitle: "Editorial Knowledge Base",
    },
  },
};
