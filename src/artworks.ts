import type { Rect } from './geometry'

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
  title: string
  artist: string
  date: string
  museum: string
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

export const artworks: Artwork[] = [
  {
    id: 'van-gogh-straw-hat',
    title: '밀짚모자를 쓴 자화상',
    artist: 'Vincent van Gogh',
    date: '1887',
    museum: 'The Metropolitan Museum of Art',
    image: '/artworks/van-gogh-straw-hat.jpg',
    width: 1286,
    height: 1600,
    slots: {
      eyes: { x: 350, y: 580, width: 420, height: 120 },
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
]
