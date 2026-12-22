export type TitleType = "anime" | "donghua" | "manga" | "manhwa" | "manhua";
export type TitleStatus = "ongoing" | "completed" | "hiatus";

export interface ItemRef {
  number: number;
  title: string;
  releasedAt: string;
  durationSec?: number;
  pages?: number;
}

export interface Title {
  slug: string;
  type: TitleType;
  status: TitleStatus;
  title: string;
  altTitles: string[];
  synopsis: string;
  year: number;
  genres: string[];
  ratingAvg: number;
  ratingCount: number;
  popularity: number;
  featured?: boolean;
  source: string;
  externalId: string;
  studio?: string;
  author?: string;
  episodeCount?: number;
  chapterCount?: number;
}

export const catalog: Title[] = [
  { slug: "solo-leveling", type: "manhwa", status: "completed", title: "Solo Leveling", altTitles: ["Na Honjaman Level Up"], synopsis: "Gerbang yang menghubungkan dunia manusia dengan monster muncul di mana-mana. Seorang pemburu peringkat terendah mendapat kesempatan langka untuk bangkit dari bayang-bayang.", year: 2018, genres: ["Action", "Fantasy", "Adventure"], ratingAvg: 8.9, ratingCount: 12840, popularity: 98, featured: true, source: "voratoon", externalId: "solo-leveling", author: "Chugong", chapterCount: 179 },
  { slug: "jujutsu-kaisen", type: "manga", status: "ongoing", title: "Jujutsu Kaisen", altTitles: ["Sorcery Fight"], synopsis: "Sekelompok penyihir jujutsu menangani kutukan yang lahir dari emosi negatif manusia. Seorang murid baru menelan jari terkutuk dan terikat pada kutukan paling berbahaya.", year: 2018, genres: ["Action", "Supernatural", "Dark Fantasy"], ratingAvg: 8.7, ratingCount: 10420, popularity: 95, featured: true, source: "shinigami", externalId: "jujutsu-kaisen", author: "Gege Akutami", chapterCount: 271 },
  { slug: "one-piece", type: "manga", status: "ongoing", title: "One Piece", altTitles: [], synopsis: "Perjalanan kru bajak laut topi jerami menyeberangi lautan grand line untuk menemukan harta karun legendaris dan mengungkap sejarah yang hilang.", year: 1997, genres: ["Adventure", "Fantasy", "Action"], ratingAvg: 9.0, ratingCount: 15300, popularity: 97, featured: true, source: "shinigami", externalId: "one-piece", author: "Eiichiro Oda", chapterCount: 1120 },
  { slug: "frieren", type: "anime", status: "ongoing", title: "Frieren: Beyond Journey's End", altTitles: ["Sousou no Frieren"], synopsis: "Setelah perjalanan pahlawan berakhir, penyihir elf abadi menempuh rute yang sama untuk memahami umur manusia yang singkat dan arti perpisahan.", year: 2023, genres: ["Adventure", "Drama", "Fantasy"], ratingAvg: 9.1, ratingCount: 9870, popularity: 94, featured: true, source: "consumet", externalId: "frieren", studio: "Madhouse", episodeCount: 28 },
  { slug: "dandadan", type: "anime", status: "ongoing", title: "Dandadan", altTitles: [], synopsis: "Dua siswa SMA dengan obsesi berbeda—satu pada alien, satu pada roh—terjebak dalam perburuan benda pusaka yang membawa mereka ke dunia tak terduga.", year: 2024, genres: ["Action", "Comedy", "Supernatural"], ratingAvg: 8.6, ratingCount: 7120, popularity: 90, featured: true, source: "consumet", externalId: "dandadan", studio: "Science SARU", episodeCount: 12 },
  { slug: "apothecary-diaries", type: "anime", status: "ongoing", title: "The Apothecary Diaries", altTitles: ["Kusuriya no Hitorigoto"], synopsis: "Seorang apoteker muda diculik dan dijual ke istana. Ketajaman observasinya membuatnya terlibat dalam misteri yang menggerogoti istana bagian dalam.", year: 2023, genres: ["Mystery", "Historical", "Drama"], ratingAvg: 8.8, ratingCount: 6890, popularity: 88, source: "consumet", externalId: "apothecary", studio: "Toho Animation Studio", episodeCount: 24 },
  { slug: "link-click", type: "donghua", status: "ongoing", title: "Link Click", altTitles: ["Shiguang Dailiren"], synopsis: "Dua pemuda dengan kekuatan melompat ke dalam foto membuka jasa penyelidikan rahasia. Setiap perubahan kecil di masa lalu membawa harga yang harus dibayar.", year: 2021, genres: ["Mystery", "Supernatural", "Thriller"], ratingAvg: 8.7, ratingCount: 5340, popularity: 86, source: "anichin", externalId: "link-click", studio: "LAN Studio", episodeCount: 24 },
  { slug: "battle-through-the-heavens", type: "donghua", status: "ongoing", title: "Battle Through the Heavens", altTitles: ["Doupo Cangqiong"], synopsis: "Seorang jenius yang kehilangan kekuatannya berjuang merebut kembali kejayaannya di dunia tempat api dan ramuan menentukan siapa yang bertahan.", year: 2017, genres: ["Action", "Fantasy", "Adventure"], ratingAvg: 8.2, ratingCount: 4980, popularity: 84, source: "anichin", externalId: "btth", studio: "Motion Magic", episodeCount: 100 },
  { slug: "soul-land", type: "donghua", status: "ongoing", title: "Soul Land", altTitles: ["Douluo Dalu"], synopsis: "Di benua tempat roh martial menentukan kekuatan, seorang pemuda menempuh jalan panjang untuk melindungi orang-orang yang ia sayangi.", year: 2018, genres: ["Action", "Adventure", "Fantasy"], ratingAvg: 8.0, ratingCount: 4520, popularity: 80, source: "anichin", externalId: "soul-land", studio: "Xuan Ji", episodeCount: 260 },
  { slug: "scissor-seven", type: "donghua", status: "ongoing", title: "Scissor Seven", altTitles: ["Wu Liuqi"], synopsis: "Tukang potong rambut yang kehilangan ingatan mencoba peruntungan sebagai pembunuh bayaran. Masalahnya, ia lebih jago melarikan diri daripada menyelesaikan pekerjaan.", year: 2018, genres: ["Action", "Comedy", "Drama"], ratingAvg: 8.4, ratingCount: 3760, popularity: 78, source: "anichin", externalId: "scissor-seven", studio: "AHA Entertainment", episodeCount: 40 },
  { slug: "chainsaw-man", type: "manga", status: "ongoing", title: "Chainsaw Man", altTitles: [], synopsis: "Seorang pemuda miskin membuat kontrak dengan iblis gergaji. Hidupnya berubah menjadi perburuan iblis yang penuh darah dan absurditas.", year: 2018, genres: ["Action", "Horror", "Comedy"], ratingAvg: 8.8, ratingCount: 11200, popularity: 92, source: "shinigami", externalId: "chainsaw-man", author: "Tatsuki Fujimoto", chapterCount: 190 },
  { slug: "oyasumi-punpun", type: "manga", status: "completed", title: "Oyasumi Punpun", altTitles: ["Goodnight Punpun"], synopsis: "Kisah pertumbuhan seorang anak yang digambarkan sebagai burung sederhana, menghadapi keluarga, cinta pertama, dan dunia yang tidak pernah ia pahami.", year: 2007, genres: ["Drama", "Psychological", "Slice of Life"], ratingAvg: 8.9, ratingCount: 5200, popularity: 70, source: "shinigami", externalId: "punpun", author: "Inio Asano", chapterCount: 147 },
  { slug: "tower-of-god", type: "manhwa", status: "ongoing", title: "Tower of God", altTitles: [], synopsis: "Seorang anak yang tumbuh di bawah menara mengikuti jejak seorang gadis ke dalam ujian berbahaya, tempat setiap lantai menguji keinginan dan kesetiaan.", year: 2010, genres: ["Action", "Fantasy", "Adventure"], ratingAvg: 8.5, ratingCount: 8100, popularity: 85, source: "voratoon", externalId: "tog", author: "SIU", chapterCount: 650 },
  { slug: "orv", type: "manhwa", status: "ongoing", title: "Omniscient Reader's Viewpoint", altTitles: ["Omniscient Reader"], synopsis: "Satu-satunya orang yang menyelesaikan novel apokaliptik mendapati dunia nyata berubah sesuai cerita yang ia baca. Ia tahu akhir cerita—tapi tidak semua orang mau mengikutinya.", year: 2020, genres: ["Action", "Fantasy", "Apocalypse"], ratingAvg: 8.9, ratingCount: 9300, popularity: 91, source: "voratoon", externalId: "orv", author: "sing N song", chapterCount: 230 },
  { slug: "tbate", type: "manhwa", status: "ongoing", title: "The Beginning After the End", altTitles: [], synopsis: "Seorang raja yang lelah dengan intrik istana terlahir kembali di dunia sihir. Kali ini ia berniat menjalani hidup dengan benar—sebelum masa lalunya menyusul.", year: 2018, genres: ["Fantasy", "Adventure", "Isekai"], ratingAvg: 8.3, ratingCount: 6100, popularity: 79, source: "voratoon", externalId: "tbate", author: "TurtleMe", chapterCount: 190 },
  { slug: "tales-of-demons-and-gods", type: "manhua", status: "ongoing", title: "Tales of Demons and Gods", altTitles: ["Yao Shen Ji"], synopsis: "Seorang petarung yang gugur di medan perang kembali ke masa mudanya. Dengan ingatan dari masa depan, ia menempuh jalan berbeda untuk melindungi kota dan murid-muridnya.", year: 2015, genres: ["Action", "Fantasy", "Reincarnation"], ratingAvg: 8.1, ratingCount: 3900, popularity: 72, source: "shinigami", externalId: "tdg", author: "Mad Snail", chapterCount: 500 },
  { slug: "martial-peak", type: "manhua", status: "ongoing", title: "Martial Peak", altTitles: ["Wu Lian Feng Dian"], synopsis: "Seorang murid biasa di sekte kecil menemukan rahasia kuno yang membuka jalan panjang menuju puncak seni bela diri antar galaksi.", year: 2016, genres: ["Action", "Martial Arts", "Fantasy"], ratingAvg: 7.9, ratingCount: 3400, popularity: 68, source: "shinigami", externalId: "martial-peak", author: "Pikapi", chapterCount: 3700 },
  { slug: "mushoku-tensei", type: "anime", status: "completed", title: "Mushoku Tensei", altTitles: ["Jobless Reincarnation"], synopsis: "Seorang pria paruh baya terlahir kembali di dunia pedang dan sihir. Ia membawa pengetahuan dari kehidupan sebelumnya—dan beban penyesalan yang sama.", year: 2021, genres: ["Fantasy", "Drama", "Isekai"], ratingAvg: 8.6, ratingCount: 7300, popularity: 82, source: "consumet", externalId: "mushoku", studio: "Studio Bind", episodeCount: 23 },
  { slug: "blue-lock", type: "anime", status: "ongoing", title: "Blue Lock", altTitles: [], synopsis: "Federasi sepak bola merancang fasilitas latihan ekstrem untuk mencetak striker terbaik Jepang. Di sana, egoisme adalah syarat untuk bertahan.", year: 2022, genres: ["Sports", "Drama"], ratingAvg: 8.3, ratingCount: 5600, popularity: 76, source: "consumet", externalId: "blue-lock", studio: "8bit", episodeCount: 24 },
  { slug: "vagabond", type: "manga", status: "hiatus", title: "Vagabond", altTitles: [], synopsis: "Seorang pendekar muda meninggalkan desanya untuk menguji dirinya di jalan pedang. Perjalanan itu perlahan mengubah pertanyaan tentang kekuatan menjadi pertanyaan tentang hidup.", year: 1998, genres: ["Action", "Historical", "Samurai"], ratingAvg: 9.2, ratingCount: 4700, popularity: 74, source: "shinigami", externalId: "vagabond", author: "Takehiko Inoue", chapterCount: 327 }
];

function releaseDate(year: number, i: number): string {
  return new Date(Date.UTC(year, 0, 7 + i * 7)).toISOString().slice(0, 10);
}

export function isVideo(t: Title): boolean {
  return t.type === "anime" || t.type === "donghua";
}

export function getTitle(slug: string): Title | undefined {
  return catalog.find((t) => t.slug === slug);
}

export function episodeList(t: Title): ItemRef[] {
  const n = t.episodeCount ?? 0;
  return Array.from({ length: n }, (_, i) => ({
    number: i + 1,
    title: `Episode ${i + 1}`,
    releasedAt: releaseDate(t.year, i),
    durationSec: 24 * 60
  }));
}

export function chapterList(t: Title): ItemRef[] {
  const n = t.chapterCount ?? 0;
  return Array.from({ length: n }, (_, i) => ({
    number: i + 1,
    title: `Chapter ${i + 1}`,
    releasedAt: releaseDate(t.year, i),
    pages: 18
  }));
}

export function latestRelease(t: Title): string {
  const list = isVideo(t) ? episodeList(t) : chapterList(t);
  return list.length ? list[list.length - 1].releasedAt : `${t.year}-01-01`;
}
