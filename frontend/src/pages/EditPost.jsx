import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../service/api";
import { toast } from "react-hot-toast";

const CATEGORIES = ["Technology", "Lifestyle", "Travel", "Food", "Business", "Health"];

const EditPost = () => {
  const { postId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ title: "", category: CATEGORIES[0], content: "" });
  const [existingImage, setExistingImage] = useState(null);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editorMode, setEditorMode] = useState("write");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/posts/${postId}`);
        if (res.data?.success) {
          const post = res.data.data;
          
          // Secure check: verify post author is current user
          // Wait, backend populate returns author as object `{ _id, name, userImage }`
          const authorId = post.author?._id || post.author;
          if (user && authorId !== user._id) {
            toast.error("You are not authorized to edit this post.");
            navigate("/");
            return;
          }

          setFormData({
            title: post.title,
            category: post.category || CATEGORIES[0],
            content: post.content,
          });
          setExistingImage(post.image);
        }
      } catch (error) {
        console.error("Error fetching post to edit:", error);
        toast.error("Failed to load post data.");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchPost();
    }
  }, [postId, user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
    setExistingImage(null); // remove existing image representation
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content || !formData.category) {
      toast.error("Please fill out all required fields.");
      return;
    }

    try {
      setSaving(true);
      const postData = new FormData();
      postData.append("title", formData.title);
      postData.append("category", formData.category);
      postData.append("content", formData.content);

      if (image) {
        postData.append("image", image);
      } else if (!existingImage) {
        // If image was removed and no new one selected, clear it
        postData.append("image", "");
      }

      const res = await api.put(`/posts/${postId}`, postData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data?.success) {
        toast.success("Post updated successfully!");
        navigate(`/posts/${postId}`);
      }
    } catch (error) {
      console.error("Error updating post:", error);
      toast.error(error.response?.data?.message || "Failed to save post changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12 px-4 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-10 right-10 w-96 h-96 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none"></div>

      <div className="max-w-3xl mx-auto z-10 relative">
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
            Edit Your Story
          </h1>
          <p className="text-slate-400 text-sm">
            Modify details, update category, content, or change the cover photo.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title and Category */}
          <div className="glass rounded-2xl border border-slate-900 p-6 space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-slate-300 mb-2">
                Story Title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                required
                disabled={saving}
                value={formData.title}
                onChange={handleChange}
                placeholder="Title of your article..."
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-slate-300 mb-2">
                Category
              </label>
              <select
                id="category"
                name="category"
                disabled={saving}
                value={formData.category}
                onChange={handleChange}
                className="w-full sm:w-64 px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-350 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cover image upload */}
          <div className="glass rounded-2xl border border-slate-900 p-6">
            <label className="block text-sm font-semibold text-slate-300 mb-3">
              Cover Image
            </label>
            
            {imagePreview || existingImage ? (
              <div className="relative rounded-xl overflow-hidden aspect-video border border-slate-800 bg-slate-900">
                <img
                  src={imagePreview || existingImage}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  disabled={saving}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-black/70 hover:bg-black/90 text-white transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-900/30 transition-colors relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={saving}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <svg className="w-10 h-10 text-slate-500 group-hover:text-indigo-400 mb-3 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm font-semibold text-slate-300">Click to upload new image</p>
                <p className="text-xs text-slate-500 mt-1">PNG, JPG, or WEBP up to 5MB</p>
              </div>
            )}
          </div>

          {/* Content editor */}
          <div className="glass rounded-2xl border border-slate-900 overflow-hidden">
            <div className="border-b border-slate-900 bg-slate-925/80 px-4 py-2 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditorMode("write")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                    editorMode === "write" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                    editorMode === "preview" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  Preview
                </button>
              </div>
              <span className="text-xs text-slate-500 font-light">Markdown / HTML supported</span>
            </div>

            <div className="p-6">
              {editorMode === "write" ? (
                <textarea
                  id="content"
                  name="content"
                  required
                  rows="12"
                  disabled={saving}
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Tell your story..."
                  className="w-full bg-transparent text-slate-100 placeholder-slate-650 resize-y focus:outline-none text-base sm:text-lg leading-relaxed font-sans"
                ></textarea>
              ) : (
                <div className="min-h-[300px] prose prose-invert prose-indigo max-w-none text-slate-350 leading-relaxed text-base sm:text-lg">
                  {formData.content ? (
                    <div dangerouslySetInnerHTML={{ __html: formData.content }} />
                  ) : (
                    <p className="text-slate-500 italic text-sm">Nothing to preview yet.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => navigate(`/posts/${postId}`)}
              className="px-5 py-2.5 rounded-xl border border-slate-800 bg-slate-900 text-sm font-semibold hover:text-white hover:border-slate-700 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-indigo-650/20 disabled:opacity-50 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPost;
