import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../service/api";
import { toast } from "react-hot-toast";

const PostDetail = () => {
  const { postId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  // Comments state
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState("");

  const fetchPostDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/posts/${postId}`);
      if (res.data?.success) {
        const postData = res.data.data;
        setPost(postData);
        setLikesCount(postData.likes?.length || 0);
        
        // If logged in, check if user has liked this post
        if (user && postData.likes) {
          setLiked(postData.likes.includes(user._id));
        }

        // Backend populates comments in getPost, but let's sort them by newest first
        const commentList = postData.comments || [];
        // Sort local array by newest (or rely on backend sort)
        setComments(commentList);
      }
    } catch (error) {
      console.error("Error fetching post:", error);
      toast.error("Failed to load article.");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPostDetails();
  }, [postId, user?._id]);

  const handleLikeToggle = async () => {
    if (!user) {
      toast.error("Please login to like this post.");
      return;
    }
    try {
      // Optimistic update
      const previouslyLiked = liked;
      setLiked(!liked);
      setLikesCount((prev) => (previouslyLiked ? prev - 1 : prev + 1));

      const res = await api.post(`/posts/like-unlike/${postId}`);
      if (res.data?.success) {
        toast.success(res.data.message);
      }
    } catch (error) {
      console.error("Error liking post:", error);
      // Revert states
      setLiked(liked);
      setLikesCount(likesCount);
      toast.error("Failed to update like status.");
    }
  };

  const handlePostDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post? This cannot be undone.")) return;
    try {
      const res = await api.delete(`/posts/${postId}`);
      if (res.data?.success) {
        toast.success("Post deleted successfully.");
        navigate("/");
      }
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error(error.response?.data?.message || "Failed to delete post.");
    }
  };

  // Comments handlers
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmittingComment(true);
      const res = await api.post(`/comments/${postId}`, { content: newComment });
      if (res.data?.success) {
        const createdComment = res.data.data; // populated comment is returned
        // Prepend new comment
        setComments((prev) => [createdComment, ...prev]);
        setNewComment("");
        toast.success("Comment posted!");
      }
    } catch (error) {
      console.error("Error posting comment:", error);
      toast.error("Failed to post comment.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      const res = await api.delete(`/comments/${commentId}`);
      if (res.data?.success) {
        setComments((prev) => prev.filter((c) => c._id !== commentId));
        toast.success("Comment deleted.");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      toast.error("Failed to delete comment.");
    }
  };

  const handleCommentEditSubmit = async (commentId) => {
    if (!editingContent.trim()) return;
    try {
      const res = await api.put(`/comments/${commentId}`, { content: editingContent });
      if (res.data?.success) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? { ...c, content: editingContent } : c))
        );
        setEditingCommentId(null);
        setEditingContent("");
        toast.success("Comment updated.");
      }
    } catch (error) {
      console.error("Error updating comment:", error);
      toast.error("Failed to update comment.");
    }
  };

  const startEditComment = (comment) => {
    setEditingCommentId(comment._id);
    setEditingContent(comment.content);
  };

  // Format creation date
  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-4">
        <h2 className="text-2xl font-bold mb-2">Post not found</h2>
        <Link to="/" className="text-indigo-400 hover:underline">Back to Home</Link>
      </div>
    );
  }

  const isPostAuthor = user && post.author?._id === user._id;

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 pb-20">
      {/* Header Container */}
      <div className="max-w-4xl mx-auto px-4 pt-8 sm:pt-12">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-450 hover:text-white mb-6 group transition-colors">
          <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to feed
        </Link>

        {/* Category badge */}
        <span className="px-3 py-1 text-xs font-semibold bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20 uppercase tracking-wider">
          {post.category}
        </span>

        {/* Title */}
        <h1 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-4 mb-6 leading-tight">
          {post.title}
        </h1>

        {/* Author Metadata Panel */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-900 mb-8">
          <div className="flex items-center gap-3">
            <img
              src={post.author?.userImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
              alt={post.author?.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-800"
            />
            <div>
              <h4 className="text-sm font-semibold text-white capitalize">{post.author?.name || "Anonymous"}</h4>
              <p className="text-xs text-slate-400">Published on {formatDate(post.createdAt)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Likes Toggler */}
            <button
              onClick={handleLikeToggle}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-sm font-medium transition-all ${
                liked
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-500"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              <svg
                className={`w-5 h-5 ${liked ? "fill-rose-500 text-rose-500" : "text-slate-450"}`}
                fill={liked ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>{likesCount} Likes</span>
            </button>

            {/* Author Controls */}
            {isPostAuthor && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/posts/edit/${post._id}`}
                  className="px-3.5 py-1.5 rounded-full border border-slate-800 bg-slate-900 text-sm font-medium hover:text-white hover:border-slate-700 transition-colors"
                >
                  Edit
                </Link>
                <button
                  onClick={handlePostDelete}
                  className="px-3.5 py-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-450 text-sm font-medium hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Featured Image */}
        {post.image && (
          <div className="w-full rounded-2xl overflow-hidden border border-slate-900 aspect-video mb-10 bg-slate-900">
            <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Article Body Content */}
        <div className="prose prose-invert prose-indigo max-w-none text-slate-300 leading-relaxed text-base sm:text-lg space-y-6">
          {/* Support HTML content rendered from database */}
          <div dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>

        {/* Comments Section */}
        <div className="mt-16 pt-10 border-t border-slate-900">
          <h3 className="font-serif text-2xl font-bold text-white mb-6">
            Comments ({comments.length})
          </h3>

          {/* Add comment Form */}
          {user ? (
            <form onSubmit={handleAddComment} className="mb-10">
              <div className="mb-4">
                <textarea
                  rows="3"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts on this story..."
                  className="w-full px-4 py-3 bg-slate-900/60 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200"
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={submittingComment || !newComment.trim()}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-sm shadow-md shadow-indigo-650/20 disabled:opacity-40 transition-colors"
              >
                {submittingComment ? "Posting..." : "Post Comment"}
              </button>
            </form>
          ) : (
            <div className="glass rounded-xl border border-slate-900 p-6 text-center mb-10">
              <p className="text-sm text-slate-450">
                You must be logged in to participate in the conversation.{" "}
                <Link to="/login" className="text-indigo-400 font-semibold hover:underline">
                  Log in
                </Link>{" "}
                or{" "}
                <Link to="/register" className="text-indigo-400 font-semibold hover:underline">
                  Sign up
                </Link>
                .
              </p>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-6">
            {comments.length === 0 ? (
              <p className="text-slate-500 text-sm italic">No comments yet. Be the first to share your thoughts!</p>
            ) : (
              comments.map((comment) => {
                const isCommentAuthor = user && comment.author?._id === user._id;
                const isEditing = editingCommentId === comment._id;

                return (
                  <div key={comment._id} className="flex gap-4 p-4 rounded-xl border border-slate-900/80 bg-slate-925/40">
                    <img
                      src={comment.author?.userImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                      alt={comment.author?.name}
                      className="w-8 h-8 rounded-full object-cover border border-slate-800 flex-shrink-0"
                    />
                    
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white capitalize">
                            {comment.author?.name || "Anonymous"}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {formatDate(comment.createdAt)}
                          </span>
                        </div>

                        {isCommentAuthor && !isEditing && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => startEditComment(comment)}
                              className="text-xs text-slate-400 hover:text-white transition-colors"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleCommentDelete(comment._id)}
                              className="text-xs text-rose-450/80 hover:text-rose-400 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            rows="2"
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                          ></textarea>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleCommentEditSubmit(comment._id)}
                              disabled={!editingContent.trim()}
                              className="px-3 py-1.5 bg-indigo-600 text-white rounded-md text-xs font-medium hover:bg-indigo-550 transition-colors"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingCommentId(null)}
                              className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-md text-xs font-medium hover:bg-slate-700 transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-300 leading-relaxed break-words whitespace-pre-wrap">
                          {comment.content}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PostDetail;
