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
  articles: {
    breadcrumbHome: string;
    breadcrumbArticles: string;
    title: string;
    description: string;
    statsArticles: string;
    statsCategories: string;
    statsUpdated: string;
    statsUnavailable: string;
    highlightBadge: string;
    readArticle: string;
    seriesPartPrefix: string;
    searchPlaceholder: string;
    searchLabel: string;
    categoriesHeading: string;
    allCategories: string;
    categoryDevelopment: string;
    categoryCreativity: string;
    tagsHeading: string;
    showAllTags: string;
    showLessTags: string;
    sortHeading: string;
    sortNewest: string;
    sortOldest: string;
    sortTitleAsc: string;
    resetFilters: string;
    activeFiltersLabel: string;
    resultsCount: string;
    clearAll: string;
    mobileFilterTrigger: string;
    mobileDrawerTitle: string;
    mobileDrawerClose: string;
    emptyTitle: string;
    emptyMessage: string;
    emptyReset: string;
    errorTitle: string;
    errorMessage: string;
    errorRetry: string;
    paginationAria: string;
    paginationPrev: string;
    paginationNext: string;
    paginationPage: string;
    noThumbnailAlt: string;
  };
  articleDetail: {
    breadcrumbHome: string;
    breadcrumbArticles: string;
    publishedLabel: string;
    readTimeLabel: string;
    seriesPositionLabel: string;
    seriesPartOf: string;
    tocHeading: string;
    tocMobileToggle: string;
    tocProgressLabel: string;
    sidebarSeriesHeading: string;
    sidebarViewSeries: string;
    resourcesHeading: string;
    copyLink: string;
    linkCopied: string;
    copyCode: string;
    codeCopied: string;
    zoomImageLabel: string;
    closeLightboxLabel: string;
    headingAnchorLabel: string;
    seriesNavAria: string;
    seriesPrev: string;
    seriesNext: string;
    seriesFirstPart: string;
    seriesLastPart: string;
    seriesViewAllParts: string;
    seriesReadingBadge: string;
    relatedHeading: string;
  };
  seriesPage: {
    breadcrumbHome: string;
    breadcrumbSeries: string;
    title: string;
    description: string;
    statsSeries: string;
    statsParts: string;
    partSingular: string;
    partPlural: string;
    updatedPrefix: string;
    startFromPartOne: string;
    playlistHeading: string;
    playlistEmpty: string;
    emptyTitle: string;
    emptyMessage: string;
    errorTitle: string;
    errorMessage: string;
    errorRetry: string;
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
    articles: {
      breadcrumbHome: "Beranda",
      breadcrumbArticles: "Artikel",
      title: "Artikel",
      description: "Catatan rekayasa, keputusan desain, dan arsip tulisan teknis dari proses membangun.",
      statsArticles: "Artikel",
      statsCategories: "Kategori",
      statsUpdated: "Pembaruan Terakhir",
      statsUnavailable: "—",
      highlightBadge: "Terbaru",
      readArticle: "Baca artikel",
      seriesPartPrefix: "Bagian",
      searchPlaceholder: "Cari judul atau ringkasan...",
      searchLabel: "Cari artikel",
      categoriesHeading: "Kategori",
      allCategories: "Semua Kategori",
      categoryDevelopment: "Development",
      categoryCreativity: "Kreativitas",
      tagsHeading: "Topik Populer",
      showAllTags: "Lihat semua",
      showLessTags: "Tampilkan lebih sedikit",
      sortHeading: "Urutkan",
      sortNewest: "Terbaru",
      sortOldest: "Terlama",
      sortTitleAsc: "Judul A–Z",
      resetFilters: "Reset filter",
      activeFiltersLabel: "Filter aktif",
      resultsCount: "hasil",
      clearAll: "Hapus semua",
      mobileFilterTrigger: "Filter",
      mobileDrawerTitle: "Filter & Urutkan",
      mobileDrawerClose: "Tutup panel filter",
      emptyTitle: "Tidak ada artikel yang cocok",
      emptyMessage: "Coba ubah kata kunci atau reset filter untuk melihat semua artikel yang tersedia.",
      emptyReset: "Reset semua filter",
      errorTitle: "Gagal memuat daftar artikel",
      errorMessage: "Terjadi gangguan saat mengambil data dari server. Silakan coba lagi.",
      errorRetry: "Coba lagi",
      paginationAria: "Navigasi halaman artikel",
      paginationPrev: "Halaman sebelumnya",
      paginationNext: "Halaman berikutnya",
      paginationPage: "Halaman",
      noThumbnailAlt: "",
    },
    articleDetail: {
      breadcrumbHome: "Beranda",
      breadcrumbArticles: "Artikel",
      publishedLabel: "Terbit",
      readTimeLabel: "Waktu Baca",
      seriesPositionLabel: "Seri",
      seriesPartOf: "Bagian {current} dari {total}",
      tocHeading: "Daftar Isi",
      tocMobileToggle: "Daftar Isi",
      tocProgressLabel: "Progres Baca",
      sidebarSeriesHeading: "Bagian dari Seri",
      sidebarViewSeries: "Lihat semua bagian",
      resourcesHeading: "Sumber & Tautan",
      copyLink: "Salin tautan",
      linkCopied: "Tautan disalin",
      copyCode: "Salin",
      codeCopied: "Disalin",
      zoomImageLabel: "Perbesar gambar",
      closeLightboxLabel: "Tutup pratinjau gambar",
      headingAnchorLabel: "Tautan ke bagian ini",
      seriesNavAria: "Navigasi seri artikel",
      seriesPrev: "Sebelumnya",
      seriesNext: "Berikutnya",
      seriesFirstPart: "Ini adalah bagian pertama",
      seriesLastPart: "Ini adalah bagian terakhir",
      seriesViewAllParts: "Lihat seluruh {total} bagian",
      seriesReadingBadge: "Sedang dibaca",
      relatedHeading: "Artikel Terkait",
    },
    seriesPage: {
      breadcrumbHome: "Beranda",
      breadcrumbSeries: "Seri",
      title: "Seri",
      description: "Kumpulan tulisan berurutan dari studi kasus, arsitektur sistem, hingga catatan desain.",
      statsSeries: "Total Seri",
      statsParts: "Total Bagian",
      partSingular: "bagian",
      partPlural: "bagian",
      updatedPrefix: "Diperbarui",
      startFromPartOne: "Mulai dari bagian 1",
      playlistHeading: "Jalur Baca",
      playlistEmpty: "Belum ada artikel dalam seri ini.",
      emptyTitle: "Belum ada seri",
      emptyMessage: "Koleksi seri akan tampil di sini setelah dipublikasikan.",
      errorTitle: "Gagal memuat halaman seri",
      errorMessage: "Terjadi gangguan saat mengambil data seri dari server. Silakan coba lagi.",
      errorRetry: "Coba lagi",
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
    articles: {
      breadcrumbHome: "Home",
      breadcrumbArticles: "Articles",
      title: "Articles",
      description: "Engineering notes, design decisions, and technical essays written from the build.",
      statsArticles: "Articles",
      statsCategories: "Categories",
      statsUpdated: "Last Updated",
      statsUnavailable: "—",
      highlightBadge: "Latest",
      readArticle: "Read article",
      seriesPartPrefix: "Part",
      searchPlaceholder: "Search title or summary...",
      searchLabel: "Search articles",
      categoriesHeading: "Categories",
      allCategories: "All Categories",
      categoryDevelopment: "Development",
      categoryCreativity: "Creativity",
      tagsHeading: "Popular Topics",
      showAllTags: "View all",
      showLessTags: "Show less",
      sortHeading: "Sort by",
      sortNewest: "Newest",
      sortOldest: "Oldest",
      sortTitleAsc: "Title A–Z",
      resetFilters: "Reset filters",
      activeFiltersLabel: "Active filters",
      resultsCount: "results",
      clearAll: "Clear all",
      mobileFilterTrigger: "Filters",
      mobileDrawerTitle: "Filter & Sort",
      mobileDrawerClose: "Close filter drawer",
      emptyTitle: "No matching articles",
      emptyMessage: "Try adjusting your search or reset the active filters to browse the full archive.",
      emptyReset: "Reset all filters",
      errorTitle: "Failed to load articles",
      errorMessage: "Something went wrong while fetching articles from the server. Please try again.",
      errorRetry: "Try again",
      paginationAria: "Article pagination",
      paginationPrev: "Previous page",
      paginationNext: "Next page",
      paginationPage: "Page",
      noThumbnailAlt: "",
    },
    articleDetail: {
      breadcrumbHome: "Home",
      breadcrumbArticles: "Articles",
      publishedLabel: "Published",
      readTimeLabel: "Read Time",
      seriesPositionLabel: "Series",
      seriesPartOf: "Part {current} of {total}",
      tocHeading: "On this page",
      tocMobileToggle: "Table of Contents",
      tocProgressLabel: "Reading Progress",
      sidebarSeriesHeading: "Part of Series",
      sidebarViewSeries: "View all parts",
      resourcesHeading: "Resources",
      copyLink: "Copy link",
      linkCopied: "Link copied",
      copyCode: "Copy",
      codeCopied: "Copied",
      zoomImageLabel: "Zoom image",
      closeLightboxLabel: "Close image preview",
      headingAnchorLabel: "Link to this section",
      seriesNavAria: "Series navigation",
      seriesPrev: "Previous",
      seriesNext: "Next",
      seriesFirstPart: "This is the first part",
      seriesLastPart: "This is the last part",
      seriesViewAllParts: "View all {total} parts",
      seriesReadingBadge: "Reading",
      relatedHeading: "Related Articles",
    },
    seriesPage: {
      breadcrumbHome: "Home",
      breadcrumbSeries: "Series",
      title: "Series",
      description: "Sequential multi-part collections — case studies, system architecture, and design logs.",
      statsSeries: "Total Series",
      statsParts: "Total Parts",
      partSingular: "part",
      partPlural: "parts",
      updatedPrefix: "Updated",
      startFromPartOne: "Start from part 1",
      playlistHeading: "Reading Path",
      playlistEmpty: "No articles in this series yet.",
      emptyTitle: "No series yet",
      emptyMessage: "Series collections will appear here once they are published.",
      errorTitle: "Failed to load series",
      errorMessage: "Something went wrong while fetching series data. Please try again.",
      errorRetry: "Try again",
    },
  },
};
