import assert from 'node:assert/strict'
import test from 'node:test'
import normalizeYouTubeVideoBlocks from '../lib/notion/normalizeYouTubeVideoBlocks.mjs'

const id = 'abcdefghijk'
const canonical = `https://www.youtube-nocookie.com/embed/${id}`
function fixture (source, displaySource, type = 'video') {
  return { block: { video: { role: 'reader', value: {
    id: 'video', type,
    properties: { source: [[source]], caption: [['Original caption']] },
    format: { block_width: 560, ...(displaySource ? { display_source: displaySource } : {}) }
  } } }, collection: {} }
}

for (const source of [
  `https://www.youtube.com/shorts/${id}?si=abc`,
  `https://youtube.com/live/${id}`,
  `https://m.youtube.com/watch?feature=share&v=${id}`,
  `https://m.youtube.com/embed/${id}`,
  `https://www.youtu.be/${id}`
]) {
  test(`normalizes ${source}`, () => {
    const map = fixture(source)
    const result = normalizeYouTubeVideoBlocks(map)
    assert.equal(result.block.video.value.format.display_source, canonical)
    assert.equal(result.block.video.value.format.block_width, 560)
    assert.strictEqual(result.block.video.value.properties, map.block.video.value.properties)
    assert.equal(map.block.video.value.format.display_source, undefined)
    assert.strictEqual(result.collection, map.collection)
  })
}

test('honors display_source already used by the renderer', () => {
  const map = fixture(`https://www.youtube.com/watch?v=${id}`, `https://www.youtube.com/shorts/${id}`)
  assert.equal(normalizeYouTubeVideoBlocks(map).block.video.value.format.display_source, canonical)
})

for (const source of [
  `https://www.youtube.com/watch?v=${id}`,
  `https://youtu.be/${id}`,
  canonical,
  `https://youtube.com.example.org/shorts/${id}`,
  `https://youtube.com@evil.org/shorts/${id}`,
  'https://www.youtube.com/shorts/invalid',
  'https://cdn.example.org/movie.mp4',
  'https://vimeo.com/123456789',
  `javascript:https://youtube.com/shorts/${id}`
]) {
  test(`leaves ${source} unchanged`, () => {
    const map = fixture(source)
    assert.strictEqual(normalizeYouTubeVideoBlocks(map), map)
  })
}

test('preserves non-video blocks and missing record maps', () => {
  const map = fixture(`https://www.youtube.com/shorts/${id}`, undefined, 'text')
  assert.strictEqual(normalizeYouTubeVideoBlocks(map), map)
  assert.equal(normalizeYouTubeVideoBlocks(undefined), undefined)
})
