import fs from "node:fs"
import path from "node:path"

const POSTS_DIR = "/Users/salt/Pictures/DDC-20260612/posts"
const IMAGES_DIR = "/Users/salt/Pictures/DDC-20260612/public/images/posts"

// Map post slugs to image bases
const POST_TO_IMAGE = {
  "zhang-yuan-luxury": "shanghai-01-zhangyuan",
  "suzhou-creek-art": "shanghai-02-suzhoucreek",
  "rockbund-art-deco": "shanghai-03-rockbond",
  "coffee-capital": "shanghai-04-coffeecapital",
  "west-bund-art": "shanghai-05-westbund",
  "ffc-lanehouse-bars": "shanghai-06-FormerFrench Concession",
  "sheng-jian-vs-xiaolongbao": "shanghai-07-xiaolongbao",
  "chasing-hudec": "shanghai-08-chasinghudec",
  "shanghai-park-effect": "shanghai-09-parkeffect",
  "lujiazui-cyberpunk": "shanghai-10-lujiazui",
}

function getImageFiles(base) {
  const files = fs.readdirSync(IMAGES_DIR)
  const img1 = files.find((f) => f.startsWith(base + "-1."))
  const img2 = files.find((f) => f.startsWith(base + "-2."))
  return { img1, img2 }
}

function fixShanghaiPost(filePath) {
  const filename = path.basename(filePath)
  const slug = filename.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.mdx$/, "")
  
  const imageBase = POST_TO_IMAGE[slug]
  if (!imageBase) {
    console.log(`⚠️  No image mapping for ${slug}`)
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

  // 1. Fix coverImage
  content = content.replace(
    /(^coverImage:\s*")[^"]+(")/m,
    `$1${img1Path}$2`
  )

  // 2. Remove ALL grid divs except the one right after "Historical Context"
  // First, find and preserve the one after Historical Context
  const historicalContextMatch = content.match(
    /(##\s+(?:The\s+)?Historical Context[^\n]*\n)([\s\S]*?)(\n##)/
  )
  
  if (historicalContextMatch) {
    const beforeHistorical = content.substring(0, historicalContextMatch.index)
    const historicalSection = historicalContextMatch[1]
    const afterHistorical = content.substring(historicalContextMatch.index + historicalContextMatch[0].length)
    
    // Check if there's already a grid after Historical Context
    const gridAfterHistorical = afterHistorical.match(
      /^<div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">[\s\S]*?<\/div>\s*/m
    )
    
    // Remove ALL grid divs from the entire content
    content = content.replace(/<div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">[\s\S]*?<\/div>\s*/g, "")
    
    // Re-insert the correct grid right after Historical Context
    const correctGrid = `<div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">
  <img src="${img1Path}" className="w-full h-64 object-cover rounded-lg" />
  <img src="${img2Path}" className="w-full h-64 object-cover rounded-lg" />
</div>
`
    content = content.replace(
      /(##\s+(?:The\s+)?Historical Context[^\n]*\n)/,
      `$1${correctGrid}`
    )
  }

  // 3. Remove all markdown images (![...](...))
  content = content.replace(/^[ \t]*!\[[^\]]*\]\([^)]+\)[ \t]*\n?/gm, "")

  // 4. Insert middle big image after "Modern Experience" heading
  content = content.replace(
    /(##\s+(?:The\s+)?\d{4}\s+Modern Experience[^\n]*\n)/,
    `$1\n![Description](${img1Path})\n\n`
  )
  content = content.replace(
    /(##\s+Modern Experience[^\n]*\n)/,
    `$1\n![Description](${img1Path})\n\n`
  )

  // 5. Append end image at the very end
  content = content.trimEnd()
  if (!content.endsWith(`![Description](${img2Path})`)) {
    content += `\n\n![Description](${img2Path})\n`
  }

  fs.writeFileSync(filePath, content, "utf8")
  console.log(`✅ Fixed ${filename}`)
  return true
}

function main() {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"))
  let fixed = 0
  
  for (const file of files) {
    const filePath = path.join(POSTS_DIR, file)
    const content = fs.readFileSync(filePath, "utf8")
    
    if (/city:\s*"Shanghai"/.test(content)) {
      if (fixShanghaiPost(filePath)) {
        fixed++
      }
    }
  }
  
  console.log(`\n✨ Fixed ${fixed} Shanghai posts`)
}

main()
