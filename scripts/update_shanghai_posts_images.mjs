import fs from "node:fs"
import path from "node:path"

const POSTS_DIR = "/Users/salt/Pictures/DDC-20260612/posts"
const IMAGES_DIR = "/Users/salt/Pictures/DDC-20260612/public/images/posts"

function listShanghaiPosts() {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"))
  const shanghai = []
  for (const f of files) {
    const full = path.join(POSTS_DIR, f)
    const txt = fs.readFileSync(full, "utf8")
    if (/city:\s*"Shanghai"/.test(txt)) shanghai.push({ file: f, full, txt })
  }
  return shanghai
}

function listShanghaiImageBases() {
  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => f.startsWith("shanghai-") && (f.endsWith(".jpg") || f.endsWith(".png")))

  /** @type {Map<string, {one?: string, two?: string}>} */
  const bases = new Map()
  for (const f of files) {
    const m = f.match(/^(shanghai-\d{2}-.+?)-([12])\.(jpg|png)$/i)
    if (!m) continue
    const base = m[1]
    const idx = m[2]
    const cur = bases.get(base) ?? {}
    if (idx === "1") cur.one = f
    if (idx === "2") cur.two = f
    bases.set(base, cur)
  }
  return bases
}

function chooseBaseForPostFilename(postFilename, bases) {
  const OVERRIDES = {
    // File slug is "rockbund", but the image base is named "rockbond"
    "2025-12-12-rockbund-art-deco.mdx": "shanghai-03-rockbond",
    // Image base contains a space (kept as-is per user's naming)
    "2025-12-27-ffc-lanehouse-bars.mdx": "shanghai-06-FormerFrench Concession",
  }

  const overridden = OVERRIDES[postFilename]
  if (overridden && bases.has(overridden)) return overridden

  // Example post filename: 2025-12-01-zhang-yuan-luxury.mdx
  const slug = postFilename.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.mdx$/, "")
  const compact = slug.replace(/-/g, "")

  /** @type {string | null} */
  let best = null
  let bestScore = -1
  for (const base of bases.keys()) {
    // base like "shanghai-03-rockbond"
    const key = base.replace(/^shanghai-\d{2}-/i, "").toLowerCase()
    const keyCompact = key.replace(/[^a-z0-9]/g, "")
    const score =
      (compact.toLowerCase().includes(keyCompact) ? keyCompact.length : 0) +
      (keyCompact.includes(compact.toLowerCase()) ? compact.length : 0)
    if (score > bestScore) {
      bestScore = score
      best = base
    }
  }

  if (!best || bestScore <= 0) return null
  return best
}

function normalizeShanghaiImagesInMdx(txt, img1, img2) {
  // 1) coverImage -> img1
  txt = txt.replace(/(^coverImage:\s*")[^"]+(")/m, `$1${img1}$2`)

  // 2) Remove all existing images/div grids in body (we'll re-insert)
  // - remove any <div className="grid ...">...</div>
  txt = txt.replace(/<div className="grid[\s\S]*?<\/div>\s*/g, "")
  // - remove markdown image lines ![...](...)
  txt = txt.replace(/^[ \t]*!\[[^\]]*\]\([^)]+\)[ \t]*\n?/gm, "")

  // 3) Insert the dual-grid after Historical Context heading (keep heading text)
  txt = txt.replace(
    /^(##\s+Historical Context[^\n]*\n)/m,
    `$1<div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">\n  <img src="${img1}" className="w-full h-64 object-cover rounded-lg" />\n  <img src="${img2}" className="w-full h-64 object-cover rounded-lg" />\n</div>\n`
  )

  // 4) Insert middle big image after Modern Experience heading
  txt = txt.replace(/^(##\s+(?:The\s+)?\d{4}\s+Modern Experience[^\n]*\n)/m, `$1\n![Description](${img1})\n`)
  txt = txt.replace(/^(##\s+Modern Experience[^\n]*\n)/m, `$1\n![Description](${img1})\n`)

  // 5) Append end image at the very end (ensure trailing newline)
  txt = txt.replace(/\s*$/, "\n\n![Description](" + img2 + ")\n")

  return txt
}

function main() {
  const posts = listShanghaiPosts()
  const bases = listShanghaiImageBases()

  const missing = []
  const updated = []

  for (const p of posts) {
    const base = chooseBaseForPostFilename(p.file, bases)
    if (!base) {
      missing.push({ post: p.file, reason: "no matching image base" })
      continue
    }
    const pair = bases.get(base)
    if (!pair?.one || !pair?.two) {
      missing.push({ post: p.file, reason: `missing -1 or -2 for base ${base}` })
      continue
    }
    const img1 = `/images/posts/${pair.one}`
    const img2 = `/images/posts/${pair.two}`
    const next = normalizeShanghaiImagesInMdx(p.txt, img1, img2)
    fs.writeFileSync(p.full, next, "utf8")
    updated.push({ post: p.file, base, img1, img2 })
  }

  console.log(JSON.stringify({ updated, missing }, null, 2))
  if (missing.length) process.exitCode = 2
}

main()

