// Generates icon-192.png and icon-512.png using pure Node.js (no deps)
// Draws a dark background with yellow ✈ text using zlib for PNG compression

const zlib = require('zlib')
const fs   = require('fs')
const path = require('path')

function makePNG(size) {
  // Create RGBA pixel buffer — dark bg (#030303) with yellow center square
  const buf = Buffer.alloc(size * size * 4)
  const cx = size / 2, cy = size / 2, r = size * 0.35

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      const dx = x - cx, dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)

      if (dist < r) {
        // Yellow circle
        buf[i]   = 0xf5  // R
        buf[i+1] = 0xc5  // G
        buf[i+2] = 0x18  // B
        buf[i+3] = 0xff  // A
      } else {
        // Dark background
        buf[i]   = 0x03
        buf[i+1] = 0x03
        buf[i+2] = 0x03
        buf[i+3] = 0xff
      }
    }
  }

  // Build raw PNG scanlines (filter byte 0 = None per row)
  const rows = []
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 4)
    row[0] = 0 // filter type None
    buf.copy(row, 1, y * size * 4, (y + 1) * size * 4)
    rows.push(row)
  }
  const raw = Buffer.concat(rows)
  const compressed = zlib.deflateSync(raw)

  function crc32(buf) {
    let c = 0xffffffff
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i]
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
    }
    return (c ^ 0xffffffff) >>> 0
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
    const t   = Buffer.from(type)
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(Buffer.concat([t, data])))
    return Buffer.concat([len, t, data, crc])
  }

  const sig  = Buffer.from([137,80,78,71,13,10,26,10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const out = path.join(__dirname, '..', 'public')
fs.writeFileSync(path.join(out, 'icon-192.png'), makePNG(192))
fs.writeFileSync(path.join(out, 'icon-512.png'), makePNG(512))
console.log('Generated icon-192.png and icon-512.png')
