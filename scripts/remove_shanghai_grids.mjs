import fs from "node:fs"
import path from "node:path"

const POSTS_DIR = "/Users/salt/Pictures/DDC-20260612/posts"

function removeGridsFromShanghaiPosts() {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"))
  let changed = 0

  for (const file of files) {
    const full = path.join(POSTS_DIR, file)
    let content = fs.readFileSync(full, "utf8")

    if (!/city:\s*"Shanghai"/.test(content)) continue

    const next = content.replace(
      /<div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">[\s\S]*?<\/div>\s*/g,
      "",
    )
    if (next !== content) {
      fs.writeFileSync(full, next, "utf8")
      changed++
      console.log(`Removed grids in ${file}`)
    }
  }

  console.log(`Done. Updated ${changed} Shanghai posts.`)
}

removeGridsFromShanghaiPosts()
