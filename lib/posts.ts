import fs from "fs/promises"
import path from "path"
import { compileMDX } from "next-mdx-remote/rsc"
import { cache, type ReactNode } from "react"

type Frontmatter = {
  title: string
  date: string
  city: string
  excerpt: string
  coverImage?: string
  tags?: string[]
}

export type Post = Frontmatter & {
  slug: string
  content: ReactNode
}

const POSTS_DIR = path.join(process.cwd(), "posts")

function assertFrontmatter(frontmatter: Frontmatter, slug: string) {
  const required = ["title", "date", "city", "excerpt"] as const
  for (const key of required) {
    if (!frontmatter[key]) {
      throw new Error(`Missing frontmatter field "${key}" in ${slug}.mdx`)
    }
  }
}

export const getAllPosts = cache(async (): Promise<Post[]> => {
  const files = await fs.readdir(POSTS_DIR)
  const mdxFiles = files.filter((file) => file.endsWith(".mdx"))

  const posts = await Promise.all(
    mdxFiles.map(async (file) => {
      const slug = file.replace(/\.mdx$/, "")
      const source = await fs.readFile(path.join(POSTS_DIR, file), "utf8")

      const { content, frontmatter } = await compileMDX<Frontmatter>({
        source,
        options: {
          parseFrontmatter: true,
        },
      })

      assertFrontmatter(frontmatter, slug)

      return {
        slug,
        ...frontmatter,
        content,
      }
    }),
  )

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )
})
