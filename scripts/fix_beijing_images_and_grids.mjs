import fs from "node:fs"
import path from "node:path"

const POSTS_DIR = "/Users/salt/Pictures/DDC-20260612/posts"
const IMAGES_DIR = "/Users/salt/Pictures/DDC-20260612/public/images/posts"

// Map Beijing slugs to image bases
const POST_TO_IMAGE = {
  "hutong-cafes-zen": "beijing-02-hutongcoffe",
  "wild-great-wall": "beijing-03-greatwall",
  "forbidden-city-secrets": "beijing-04-forbiddencity",
  "roast-duck-locals": "beijing-05-beyondquanjude",
  "temple-heaven-acoustics": "beijing-06-heaventemple",
  "beihai-park-winter": "beijing-07-beihaipark",
  "798-art-district": "beijing-08-798",
  "sanlitun-evolution": "beijing-09-sanlitun",
  "nanshi-old-beijing": "beijing-10-nanshi",
}

function getImageFiles(base) {
  const files = fs.readdirSync(IMAGES_DIR)
  const img1 = files.find((f) => f.startsWith(base + "-1."))
  const img2 = files.find((f) => f.startsWith(base + "-2."))
  return { img1, img2 }
}

function fixBeijingPost(filePath) {
  const filename = path.basename(filePath)
  const slug = filename.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.mdx$/, "")

  const imageBase = POST_TO_IMAGE[slug]
  if (!imageBase) {
    console.log(`⚠️  No Beijing image mapping for ${slug}`)
    return false
  }

  const { img1, img2 } = getImageFiles(imageBase)
  if (!img1 || !img2) {
    console.log(`⚠️  Missing images for ${imageBase}: ${img1 ? "" : "img1"} ${img2 ? "" : "img2"}`)
    return false
  }

  const img1Path = `/images/posts/${img1}`
  const img2Path = `/images/posts/${img2}`

  let content = fs.readFileSync(filePath, "utf8")

  // 1. Ensure coverImage uses -1
  content = content.replace(
    /(^coverImage:\s*")[^"]+(")/m,
    `$1${img1Path}$2`,
  )

  // 2. Remove any inline double-grid blocks in the MDX body
  content = content.replace(
    /<div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">[\s\S]*?<\/div>\s*/g,
    "",
  )

  // 3. Remove all markdown images (we only rely on hero grid + mid/end big images)
  content = content.replace(/^[ \t]*!\[[^\]]*\]\([^)]+\)[ \t]*\n?/gm, "")

  // 4. Insert middle big image after "Modern Experience" heading
  content = content.replace(
    /(##\s+(?:The\s+)?Modern Experience[^\n]*\n)/,
    `$1\n![Description](${img1Path})\n\n`,
  )

  // 5. Append end image at the very end
  content = content.trimEnd()
  if (!content.endsWith(`![Description](${img2Path})`)) {
    content += `\n\n![Description](${img2Path})\n`
  }

  fs.writeFileSync(filePath, content, "utf8")
  console.log(`✅ Fixed Beijing post ${filename}`)
  return true
}

function main() {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"))
  let fixed = 0

  for (const file of files) {
    const full = path.join(POSTS_DIR, file)
    const txt = fs.readFileSync(full, "utf8")
    if (!/city:\s*"Beijing"/.test(txt)) continue

    if (fixBeijingPost(full)) fixed++
  }

  console.log(`\n✨ Fixed ${fixed} Beijing posts`)
}

main()

