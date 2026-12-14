import type { Rect } from './geometry'
import type { Localized } from './i18n/messages'

/** Rights record kept for every artwork shipped as a static file. */
export interface ArtworkRights {
  /** Official object page. */
  objectUrl: string
  /** Official file the local image was made from. */
  downloadUrl: string
  /** Rights label as shown by the provider. */
  label: string
  policyUrl: string
  /** Date the label was checked (YYYY-MM-DD). */
  checkedAt: string
  note: string
}

export interface Artwork {
  id: string
  title: Localized
  artist: string
  date: string
  museum: Localized
  /** Same-origin path under public/. */
  image: string
  /** Natural size of the local image; slot rects are in these pixels. */
  width: number
  height: number
  slots: {
    eyes: Rect
    mouth: Rect
  }
  rights: ArtworkRights
}

const MET: Localized = { ko: '메트로폴리탄 미술관', ja: 'メトロポリタン美術館' }
const CLEVELAND: Localized = { ko: '클리블랜드 미술관', ja: 'クリーブランド美術館' }

const RIGHTS_CHECKED_AT = '2026-12-14'

/** The Met Open Access record. `path` is under images.metmuseum.org/CRDImages/. */
function metRights(objectId: number, path: string, originalSize: string): ArtworkRights {
  const downloadUrl = `https://images.metmuseum.org/CRDImages/${path}`
  return {
    objectUrl: `https://www.metmuseum.org/art/collection/search/${objectId}`,
    downloadUrl,
    label: 'Public Domain (The Met Open Access, CC0)',
    policyUrl: 'https://www.metmuseum.org/policies/frequently-asked-questions-image-and-data-resources',
    checkedAt: RIGHTS_CHECKED_AT,
    note: `Met Collection API objects/${objectId}: isPublicDomain=true, primaryImage=downloadUrl. ${originalSize} 원본을 높이 1600px JPEG(q85)로 축소.`,
  }
}

/** Cleveland Museum of Art Open Access record (print-size JPEG). */
function clevelandRights(accession: string, processing: string): ArtworkRights {
  return {
    objectUrl: `https://www.clevelandart.org/art/${accession}`,
    downloadUrl: `https://openaccess-cdn.clevelandart.org/${accession}/${accession}_print.jpg`,
    label: 'CC0 (Cleveland Museum of Art Open Access)',
    policyUrl: 'https://www.clevelandart.org/open-access',
    checkedAt: RIGHTS_CHECKED_AT,
    note: `Open Access API artworks/${accession}: share_license_status=CC0. ${processing}, JPEG(q85).`,
  }
}

export const artworks: Artwork[] = [
  {
    id: 'van-gogh-straw-hat',
    title: { ko: '밀짚모자를 쓴 자화상', ja: '麦わら帽子の自画像' },
    artist: 'Vincent van Gogh',
    date: '1887',
    museum: { ko: '메트로폴리탄 미술관', ja: 'メトロポリタン美術館' },
    image: '/artworks/van-gogh-straw-hat.jpg',
    width: 1286,
    height: 1600,
    slots: {
      eyes: { x: 350, y: 540, width: 420, height: 160 },
      mouth: { x: 462, y: 865, width: 200, height: 100 },
    },
    rights: {
      objectUrl: 'https://www.metmuseum.org/art/collection/search/436532',
      downloadUrl: 'https://images.metmuseum.org/CRDImages/ep/original/DT1502_cropped2.jpg',
      label: 'Public Domain (The Met Open Access, CC0)',
      policyUrl: 'https://www.metmuseum.org/policies/frequently-asked-questions-image-and-data-resources',
      checkedAt: '2026-12-13',
      note: 'Met Collection API objects/436532: isPublicDomain=true, primaryImage=downloadUrl. 2829x3520 원본을 높이 1600px JPEG(q85)로 축소.',
    },
  },
  {
    id: 'rembrandt-1660',
    title: { ko: '자화상', ja: '自画像' },
    artist: 'Rembrandt van Rijn',
    date: '1660',
    museum: MET,
    image: '/artworks/rembrandt-1660.jpg',
    width: 1319,
    height: 1600,
    slots: {
      eyes: { x: 520, y: 520, width: 240, height: 95 },
      mouth: { x: 590, y: 705, width: 120, height: 55 },
    },
    rights: metRights(437397, 'ep/original/DP-16323-001.jpg', '3298x4000'),
  },
  {
    id: 'ingres-broglie',
    title: { ko: '브로이 공작 부인', ja: 'ブロイ公爵夫人' },
    artist: 'Jean Auguste Dominique Ingres',
    date: '1851–53',
    museum: MET,
    image: '/artworks/ingres-broglie.jpg',
    width: 1207,
    height: 1600,
    slots: {
      eyes: { x: 550, y: 330, width: 170, height: 65 },
      mouth: { x: 605, y: 430, width: 80, height: 38 },
    },
    rights: metRights(459106, 'rl/original/DP-19264-001.jpg', '3019x4000'),
  },
  {
    id: 'fragonard-coignet',
    title: { ko: '개를 안은 쿠아녜 드 쿠르송 부인', ja: '犬を抱くコワニェ・ド・クールソン夫人' },
    artist: 'Jean Honoré Fragonard',
    date: 'ca. 1769',
    museum: MET,
    image: '/artworks/fragonard-coignet.jpg',
    width: 1280,
    height: 1600,
    slots: {
      eyes: { x: 520, y: 380, width: 240, height: 85 },
      mouth: { x: 575, y: 525, width: 110, height: 55 },
    },
    rights: metRights(436323, 'ep/original/DP-1019-01.jpg', '3201x4000'),
  },
  {
    id: 'sessai-woman',
    title: { ko: '여인 초상', ja: '女性像' },
    artist: 'Tsukioka Sessai (attributed)',
    date: '19th century',
    museum: MET,
    image: '/artworks/sessai-woman.jpg',
    width: 1239,
    height: 1600,
    slots: {
      eyes: { x: 505, y: 412, width: 250, height: 85 },
      mouth: { x: 625, y: 580, width: 85, height: 42 },
    },
    rights: metRights(48907, 'as/original/29_100_513_76289.jpg', '2000x2582, 흑백 사진'),
  },
  {
    id: 'sharaku-oniji',
    title: { ko: '얏코 에도베에 역의 3대 오타니 오니지', ja: '三代目大谷鬼次の奴江戸兵衛' },
    artist: 'Tōshūsai Sharaku',
    date: '1794',
    museum: MET,
    image: '/artworks/sharaku-oniji.jpg',
    width: 1069,
    height: 1600,
    slots: {
      eyes: { x: 712, y: 468, width: 205, height: 145 },
      mouth: { x: 720, y: 765, width: 170, height: 60 },
    },
    rights: metRights(37358, 'as/original/DP130228.jpg', '2538x3799'),
  },
  {
    id: 'utamaro-bath',
    title: { ko: '목욕 후 쉬는 여인', ja: '湯上がりにくつろぐ女' },
    artist: 'Kitagawa Utamaro',
    date: '1790s',
    museum: MET,
    image: '/artworks/utamaro-bath.jpg',
    width: 1044,
    height: 1600,
    slots: {
      eyes: { x: 340, y: 528, width: 200, height: 137 },
      mouth: { x: 315, y: 808, width: 75, height: 48 },
    },
    rights: metRights(36623, 'as/original/DP135573.jpg', '1290x1977'),
  },
  {
    id: 'chae-official',
    title: { ko: '관료 초상', ja: '官僚の肖像' },
    artist: 'Chae Yongshin (채용신)',
    date: '1921',
    museum: CLEVELAND,
    image: '/artworks/chae-official.jpg',
    width: 1807,
    height: 1600,
    slots: {
      eyes: { x: 720, y: 468, width: 280, height: 102 },
      mouth: { x: 810, y: 640, width: 120, height: 60 },
    },
    rights: clevelandRights('2020.259', '1920x3400 전신상 중 상단 1920x1700을 잘라 높이 1600px로 축소'),
  },
  {
    id: 'joseon-official',
    title: { ko: '관원 초상', ja: '官人の肖像' },
    artist: 'Unknown (Joseon)',
    date: 'early 1800s',
    museum: CLEVELAND,
    image: '/artworks/joseon-official.jpg',
    width: 1667,
    height: 1600,
    slots: {
      eyes: { x: 600, y: 445, width: 240, height: 105 },
      mouth: { x: 680, y: 680, width: 110, height: 55 },
    },
    rights: clevelandRights('1999.45', '1771x3400 전신상 중 상단 1771x1700을 잘라 높이 1600px로 축소'),
  },
]
