import { BlogTabs } from "@/components/blog-tabs"
import { Footer } from "@/components/footer"
import { Navigation } from "@/components/navigation"
import { getAllPosts } from "@/lib/posts"

export default async function BlogPage() {
  const posts = await getAllPosts()

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 py-16 px-6 md:px-10">
        <div className="max-w-7xl mx-auto mb-10 space-y-3">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Field Notes</p>
          <h1 className="text-3xl md:text-4xl font-bold">DDC Insider Blog</h1>
          <p className="text-muted-foreground">
            {posts.length} longform guides across Shanghai, Beijing, and Guangzhou—tap a city, then open an article to read the full MDX content.
          </p>
        </div>
        <BlogTabs posts={posts} />
      </main>
      <Footer />
    </div>
  )
}
