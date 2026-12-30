// react-notion-x 6.16.0 doesn't recognize Shorts, Live, or mobile URLs.
// Normalize only these formats, leaving ordinary videos and other embeds alone.
function normalizeYouTubeUrl (value) {
  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol)) return null
    if (url.username || url.password || url.port) return null

    const [kind, pathId] = url.pathname.split('/').filter(Boolean)
    const host = url.hostname
    let id
    if (host === 'www.youtu.be') {
      id = kind
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
      if (['shorts', 'live'].includes(kind)) {
        id = pathId
      } else if (host === 'm.youtube.com') {
        if (kind === 'watch') id = url.searchParams.get('v')
        else if (['embed', 'v'].includes(kind)) id = pathId
      }
    }
    if (!/^[A-Za-z0-9_-]{11}$/.test(id || '')) return null
    return `https://www.youtube-nocookie.com/embed/${id}`
  } catch {
    return null
  }
}

export default function normalizeYouTubeVideoBlocks (recordMap) {
  if (!recordMap?.block) return recordMap
  let blockMap = recordMap.block
  for (const [id, entry] of Object.entries(blockMap)) {
    const block = entry?.value
    if (block?.type !== 'video') continue
    const source = recordMap.signed_urls?.[block.id] || block.properties?.source?.[0]?.[0]
    if (!source || !/youtube|youtu\.be/i.test(source)) continue
    const displaySource = block.format?.display_source || source
    const canonical = normalizeYouTubeUrl(displaySource)
    if (!canonical) continue
    if (blockMap === recordMap.block) blockMap = { ...blockMap }
    blockMap[id] = {
      ...entry,
      value: {
        ...block,
        format: { ...block.format, display_source: canonical }
      }
    }
  }
  return blockMap === recordMap.block ? recordMap : { ...recordMap, block: blockMap }
}
