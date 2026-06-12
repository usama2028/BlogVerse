import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../service/api";
import { toast } from "react-hot-toast";

const CATEGORIES = ["All", "Technology", "Lifestyle", "Travel", "Food", "Business", "Health"];

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("new");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);

  // Debounced search query or trigger search on button click.
  // We'll run fetch on filters change.
  const fetchPosts = async () => {
    try {
      setLoading(true);
      let queryUrl = `/posts?page=${page}&limit=6&sortBy=${sortBy}`;
      
      let searchQuery = search.trim();
      // If a category other than "All" is active, and search is empty, the API supports `/posts/category/:category`
      // Wait, `/posts` with search query handles categories automatically via regex match. Let's look at `getAllPosts` in post.controller.js:
      // query.$or=[ {title:{$regex:search,$options:"i"}}, {content:{$regex:search,$options:"i"}}, {category:{$regex:search,$options:"i"}} ]
      // But we can also query specific category. To get the best of both worlds, if activeCategory !== "All", we can append it or use the category endpoint.
      // Wait! Let's check `getAllPosts` again. It searches title, content, or category for the `search` query.
      // If we want to filter by category specifically AND support searching at the same time:
      // Let's check if the API supports it. In `getAllPosts` (post.controller.js line 152):
      // const query ={}
      // if (search) { query.$or = [...] }
      // This means there's no separate `category` query param in `getAllPosts`, but `category` is matched inside `search`.
      // Wait, if we want to query by category, we can search for the category name itself! E.g. `search=Technology`.
      // Or we can use `/posts/category/${activeCategory}` which is the category posts endpoint:
      // `router.route("/category/:category").get(getCategoryPosts)`
      // Let's look at `getCategoryPosts` (post.controller.js line 211):
      // It returns the posts directly in `data` (no pagination in getCategoryPosts, just an array of posts).
      // Let's make it smart:
      // If activeCategory is "All", we use `/posts` which has pagination, sorting, and search.
      // If activeCategory is NOT "All" and there is no custom search text, we can use `/posts/category/${activeCategory}` or `/posts?search=${activeCategory}`.
      // Actually, if we use `/posts?search=${activeCategory}` (or search terms), it will query using pagination and sorting!
      // But wait, what if the user wants to search within a category? The backend's `getAllPosts` searches everything with `$or` on `search`.
      // Let's make the query URL dynamically:
      let searchParam = "";
      if (activeCategory !== "All" && searchQuery) {
        // If both category and search query are present, search for the query text.
        searchParam = searchQuery;
      } else if (activeCategory !== "All") {
        searchParam = activeCategory;
      } else if (searchQuery) {
        searchParam = searchQuery;
      }

      if (searchParam) {
        queryUrl += `&search=${encodeURIComponent(searchParam)}`;
      }

      const res = await api.get(queryUrl);
      if (res.data?.success) {
        // Response format is { posts, totalPosts, totalPages, currentPage }
        setPosts(res.data.data.posts || []);
        setTotalPages(res.data.data.totalPages || 1);
        setTotalPosts(res.data.data.totalPosts || 0);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("Failed to load blog posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [page, activeCategory, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPosts();
  };

  // Utility to strip HTML tags for snippet display
  const stripHtml = (html) => {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, "");
  };

  // Format creation date
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="bg-slate-950 min-h-screen text-white pb-16">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-slate-925 py-20 border-b border-slate-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-60"></div>
        
        {/* Glow Spots */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none"></div>
        <div className="absolute top-1/3 right-1/4 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none"></div>

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <span className="px-3 py-1 text-xs font-semibold tracking-wider text-indigo-400 bg-indigo-500/10 rounded-full border border-indigo-500/20 uppercase">
            Welcome to BlogVerse
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl font-extrabold tracking-tight text-white mt-6 mb-6 leading-tight">
            Discover articles, ideas, and{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              creative stories
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8 font-light">
            A premium space for developers, creators, and thinkers to share knowledge and discuss ideas in web technology, lifestyle, and design.
          </p>
          
          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto flex gap-2">
            <div className="relative flex-grow">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search posts by title, categories..."
                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
              />
              <svg
                className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Main Content Feed */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          
          {/* Sidebar / Filters (Desktop) */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="glass rounded-2xl border border-slate-900 p-5 space-y-6">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3.5">
                  Categories
                </h3>
                <div className="flex flex-wrap lg:flex-col gap-2">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category}
                      onClick={() => {
                        setActiveCategory(category);
                        setPage(1);
                      }}
                      className={`px-3 py-2 text-left rounded-lg text-sm font-medium transition-all duration-150 ${
                        activeCategory === category
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
                          : "text-slate-400 hover:bg-slate-900 hover:text-white"
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-900 pt-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Sort By
                </h3>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-350 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="new">Newest First</option>
                  <option value="old">Oldest First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Posts Grid */}
          <div className="flex-grow w-full">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="glass rounded-2xl border border-slate-900 h-96 animate-pulse p-5 space-y-4">
                    <div className="w-full h-48 bg-slate-900 rounded-xl"></div>
                    <div className="h-4 bg-slate-900 rounded w-1/4"></div>
                    <div className="h-6 bg-slate-900 rounded w-3/4"></div>
                    <div className="h-4 bg-slate-900 rounded w-5/6"></div>
                    <div className="flex gap-3 pt-3">
                      <div className="w-10 h-10 bg-slate-900 rounded-full"></div>
                      <div className="space-y-2 flex-grow">
                        <div className="h-3 bg-slate-900 rounded w-1/3"></div>
                        <div className="h-3 bg-slate-900 rounded w-1/4"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="glass rounded-2xl border border-slate-900 p-12 text-center">
                <svg
                  className="w-16 h-16 text-slate-600 mx-auto mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
                <h3 className="text-xl font-semibold mb-1">No posts found</h3>
                <p className="text-slate-500 text-sm">
                  We couldn't find any articles matching your filters or search query.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                    setPage(1);
                  }}
                  className="mt-4 px-4 py-2 text-sm font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg transition-colors border border-indigo-500/20"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {posts.map((post) => (
                    <article
                      key={post._id}
                      className="glass rounded-2xl border border-slate-900 overflow-hidden flex flex-col hover:border-slate-800 hover:-translate-y-1 transition-all duration-300 group"
                    >
                      {/* Image */}
                      <Link to={`/posts/${post._id}`} className="block overflow-hidden h-48 bg-slate-900 relative">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-900 to-indigo-950/40 flex items-center justify-center text-slate-700">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                        <span className="absolute top-3 right-3 px-2.5 py-1 text-xs font-semibold rounded-md bg-indigo-600/90 text-white backdrop-blur-sm">
                          {post.category}
                        </span>
                      </Link>

                      {/* Content */}
                      <div className="p-5 flex-grow flex flex-col">
                        <span className="text-xs text-slate-500 font-medium mb-2 block">
                          {formatDate(post.createdAt)}
                        </span>
                        
                        <h3 className="font-serif text-xl font-bold mb-2 text-white group-hover:text-indigo-400 transition-colors line-clamp-2">
                          <Link to={`/posts/${post._id}`}>{post.title}</Link>
                        </h3>

                        <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3">
                          {stripHtml(post.content)}
                        </p>

                        <div className="mt-auto pt-4 border-t border-slate-900/60 flex items-center justify-between">
                          {/* Author */}
                          <div className="flex items-center gap-2.5">
                            <img
                              src={post.author?.userImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                              alt={post.author?.name || "Author"}
                              className="w-7 h-7 rounded-full object-cover border border-slate-800"
                            />
                            <span className="text-xs font-medium text-slate-300 capitalize">
                              {post.author?.name || "Anonymous"}
                            </span>
                          </div>

                          {/* Stats */}
                          <div className="flex items-center gap-3.5 text-slate-500 text-xs font-medium">
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4 text-rose-500/80" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                              </svg>
                              {post.likes?.length || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg className="w-4 h-4 text-indigo-450" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                              {post.comments?.length || 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 mt-10">
                    <button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      className="px-4 py-2 bg-slate-900 border border-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-850 hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-slate-400">
                      Page <span className="font-semibold text-white">{page}</span> of {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                      className="px-4 py-2 bg-slate-900 border border-slate-800 text-sm font-semibold rounded-lg hover:bg-slate-850 hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;
