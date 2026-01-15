"use client"

import { useState } from "react"
import type { ReactNode } from "react"
import Image from "next/image"
import { ChevronRight } from "lucide-react"

export interface CityPost {
  slug: string
  city: string
  title: string
  date: string
  excerpt: string
  coverImage?: string
  tags?: string[]
  images?: string[]
  content: ReactNode
}

interface BlogTabsProps {
  posts: CityPost[]
}

// Guangzhou posts are intentionally hidden from the UI.
const CITIES = ["Shanghai", "Beijing"] as const

const DEFAULT_IMAGES: Record<string, string[]> = {
  Shanghai: ["/shanghai-skyline-modern-city.jpg", "/walking-tour-chinese-city-streets.jpg"],
  Beijing: ["/beijing-forbidden-city-skyline.jpg", "/beijing-forbidden-city-ancient-temple.jpg"],
  Guangzhou: ["/guangzhou-cityscape-skyline.jpg", "/guangzhou-city-streets-walking.jpg"],
}

function getImagesForPost(post: CityPost) {
  const imgs: string[] = []
  if (post.coverImage) {
    // Always use cover image as the first (left) hero image
    imgs.push(post.coverImage)

    // If coverImage follows the "-1.ext" convention, derive "-2" with common extensions
    const match = post.coverImage.match(/^(.*)-1\.([a-zA-Z0-9]+)$/)
    if (match) {
      const base = match[1]
      const ext = match[2]
      // Map known mismatched extensions for specific files
      const knownMismatches: Record<string, string> = {
        "/images/posts/shanghai-06-ffc-1.jpg": "/images/posts/shanghai-06-ffc-2.png",
        "/images/posts/shanghai-07-xiaolongbao-1.png": "/images/posts/shanghai-07-xiaolongbao-2.jpg",
        "/images/posts/beijing-05-beyondquanjude-1.jpg": "/images/posts/beijing-05-beyondquanjude-2.png",
        "/images/posts/beijing-06-heaventemple-1.png": "/images/posts/beijing-06-heaventemple-2.jpg",
        "/images/posts/beijing-07-beihaipark-1.jpg": "/images/posts/beijing-07-beihaipark-2.png",
        "/images/posts/beijing-08-798-1.png": "/images/posts/beijing-08-798-2.jpg",
        "/images/posts/beijing-09-sanlitun-1.png": "/images/posts/beijing-09-sanlitun-2.jpg",
      }
      if (knownMismatches[post.coverImage]) {
        imgs.push(knownMismatches[post.coverImage])
      } else {
        // Default: use same extension
        const second = `${base}-2.${ext}`
        if (!imgs.includes(second)) {
          imgs.push(second)
        }
      }
    }
  }

  // Optional additional images coming from MDX/frontmatter
  if (post.images && post.images.length > 0) imgs.push(...post.images)

  // Fallback defaults only if we still have fewer than 2 images
  const defaults =
    DEFAULT_IMAGES[post.city] ?? ["/walking-tour-chinese-city-streets.jpg", "/shanghai-skyline-modern-city.jpg"]
  for (const url of defaults) {
    if (imgs.length >= 2) break
    if (!imgs.includes(url)) imgs.push(url)
  }
  return imgs.slice(0, 2)
}

export function BlogTabs({ posts }: BlogTabsProps) {
  const [activeCity, setActiveCity] = useState<string>("Shanghai")
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)

  const cityPosts = posts.filter((p) => p.city === activeCity)
  const selectedPost = selectedSlug ? posts.find((p) => p.slug === selectedSlug) : null

  return (
    <div className="flex gap-6 max-w-7xl mx-auto min-h-[70vh]">
      {/* Left Sidebar */}
      <aside className="w-64 shrink-0 border-r border-border/40 pr-6">
        <nav className="space-y-1 sticky top-24">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground mb-4">Cities</p>
          {CITIES.map((city) => {
            const isActive = city === activeCity
            return (
              <button
                key={city}
                onClick={() => {
                  setActiveCity(city)
                  setSelectedSlug(null)
                }}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors font-medium ${
                  isActive
                    ? "bg-primary/10 text-primary border-l-4 border-primary"
                    : "hover:bg-accent/50 text-muted-foreground"
                }`}
              >
                {city}
              </button>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        {selectedPost ? (
          /* Full Article View */
          <article className="space-y-8">
            <button
              onClick={() => setSelectedSlug(null)}
              className="inline-flex items-center gap-2 px-6 py-3 text-lg font-medium bg-primary/10 hover:bg-primary/20 text-primary rounded-xl transition-colors mb-6"
            >
              ← Back to {activeCity} articles
            </button>

            {/* Hero Images */}
            <div className="grid grid-cols-2 gap-4">
              {getImagesForPost(selectedPost).map((src, idx) => (
                <div key={idx} className="relative aspect-[16/10] rounded-2xl overflow-hidden">
                  <Image
                    src={src}
                    alt={`${selectedPost.title} image ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <header className="space-y-3">
              <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">{selectedPost.city}</p>
              <h1 className="text-3xl md:text-4xl font-bold">{selectedPost.title}</h1>
              <p className="text-sm text-muted-foreground">{selectedPost.date}</p>
              <p className="text-lg text-muted-foreground">{selectedPost.excerpt}</p>
            </header>

            <div className="prose prose-neutral dark:prose-invert max-w-none space-y-6 text-base leading-relaxed">
              {selectedPost.content}
            </div>

            {/* Bottom back button */}
            <button
              onClick={() => setSelectedSlug(null)}
              className="inline-flex items-center gap-2 px-6 py-3 text-lg font-medium bg-primary/10 hover:bg-primary/20 text-primary rounded-xl transition-colors mt-8"
            >
              ← Back to {activeCity} articles
            </button>
          </article>
        ) : (
          /* Article List View */
          <div className="space-y-6">
            <header className="border-b border-border/40 pb-6">
              <h2 className="text-2xl font-bold">{activeCity} Dispatches</h2>
              <p className="text-muted-foreground mt-1">
                {cityPosts.length} article{cityPosts.length !== 1 && "s"} from {activeCity}
              </p>
            </header>

            <div className="space-y-4">
              {cityPosts.map((post) => (
                <button
                  key={post.slug}
                  onClick={() => setSelectedSlug(post.slug)}
                  className="w-full text-left group bg-card border border-border/50 rounded-2xl p-5 hover:border-primary/50 hover:shadow-lg transition-all flex gap-5"
                >
                  {/* Thumbnail */}
                  <div className="relative w-32 h-24 rounded-xl overflow-hidden shrink-0">
                    <Image src={getImagesForPost(post)[0]} alt={post.title} fill className="object-cover" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{post.date}</p>
                    <h3 className="text-lg font-semibold group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 self-center" />
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
