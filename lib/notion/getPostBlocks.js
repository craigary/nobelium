import api from '@/lib/server/notion-api'
import normalizeYouTubeVideoBlocks from './normalizeYouTubeVideoBlocks.mjs'

export async function getPostBlocks (id) {
  const pageBlock = await api.getPage(id)
  return normalizeYouTubeVideoBlocks(pageBlock)
}
