const assert = require('assert').strict
const fs = require('fs')
const path = require('path')

const HtmlToSvg = require(
  path.resolve(__dirname, '../src/index.js')
).default

const fontBytes = fs.readFileSync(
  path.resolve(__dirname, '../example/fonts/ahem.ttf')
)

function fontResponse () {
  return {
    ok: true,
    arrayBuffer: async () => fontBytes.buffer.slice(
      fontBytes.byteOffset,
      fontBytes.byteOffset + fontBytes.byteLength
    )
  }
}

module.exports = async function () {
  const originalFetch = global.fetch
  const font = { family: 'Ahem', url: 'fonts/ahem.ttf' }
  const renderer = new HtmlToSvg({ fonts: [font] })
  let resolveFetch

  try {
    global.fetch = () => new Promise(resolve => {
      resolveFetch = resolve
    })

    const preload = renderer.preload()
    renderer.destroy()
    resolveFetch(fontResponse())
    await preload

    assert.equal(font.opentype, undefined)

    global.fetch = async () => fontResponse()
    await renderer.preload()
    assert.equal(typeof font.opentype.getPath, 'function')
  } finally {
    renderer.destroy()
    global.fetch = originalFetch
  }
}
