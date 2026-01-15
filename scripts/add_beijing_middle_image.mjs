import fs from "node:fs"
import path from "node:path"

const POSTS_DIR = "/Users/salt/Pictures/DDC-20260612/posts"

function addMiddleImage() {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"))
  let changed = 0

  for (const file of files) {
    const full = path.join(POSTS_DIR, file)
    let content = fs.readFileSync(full, "utf8")

    if (!/city:\s*"Beijing"/.test(content)) continue

    // Extract coverImage to get the -1 image path
    const coverMatch = content.match(/coverImage:\s*"([^"]+)"/)
    if (!coverMatch) continue
    const img1 = coverMatch[1]

    // Check if there's already an image after Modern Experience
    // Pattern: ## Modern Experience or ## The 2026 Modern Experience
    const modernExpMatch = content.match(/(##\s+(?:The\s+)?(?:\d{4}\s+)?Modern Experience[^\n]*\n)/)
    if (!modernExpMatch) continue

    // Check if there's already an image right after Modern Experience heading
    const afterHeading = content.substring(content.indexOf(modernExpMatch[0]) + modernExpMatch[0].length)
    if (afterHeading.trimStart().startsWith("![")) continue // Already has image

    // Insert the -1 image after Modern Experience heading
    content = content.replace(
      modernExpMatch[0],
      `${modernExpMatch[0]}\n![Description](${img1})\n\n`
    )

    fs.writeFileSync(full, content, "utf8")
    changed++
    console.log(`✅ Added middle image to ${file}`)
  }

  console.log(`\n✨ Updated ${changed} Beijing posts`)
}

addMiddleImage()
