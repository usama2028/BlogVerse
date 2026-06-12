import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../service/api";
import { toast } from "react-hot-toast";

const CATEGORIES = ["Technology", "Lifestyle", "Travel", "Food", "Business", "Health"];

const CreatePost = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: "", category: CATEGORIES[0], content: "" });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Editor mode: 'write' or 'preview'
  const [editorMode, setEditorMode] = useState("write");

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content || !formData.category) {
      toast.error("Please enter title, category, and content.");
      return;
    }

    try {
      setLoading(true);
      const postData = new FormData();
      postData.append("title", formData.title);
      postData.append("category", formData.category);
      // Wait, backend expects content (which can be HTML or markdown/text).
      // If we store it directly, we will send the content string.
      // Let's replace line breaks in text with <p> or just store simple line breaks to keep it clean.
      // Actually, since it supports HTML in backend, let's wrap paragraphs or send it raw.
      // If user typed simple paragraphs, let's convert double newlines to paragraphs for a clean look, or just send content raw. Sending it raw is perfect, especially if the user can type basic HTML, or we convert newlines to `<br/>`. Let's do a simple utility to convert newlines to paragraphs when submitting if there's no HTML tags, or just save it directly! Saving directly works. Let's do simple HTML conversion for standard text:
      let processedContent = formData.content;
      if (!processedContent.includes("<p>") && !processedContent.includes("<br")) {
        processedContent = processedContent
          .split("\n\n")
          .map((para) => `<p class="mb-4">${para.replace(/\n/g, "<br />")}</p>`)
          .join("");
      }
      
      postData.append("content", processedContent);
      if (image) {
        postData.append("image", image);
      }

      const res = await api.post("/posts", postData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data?.success) {
        toast.success("Post created successfully!");
        navigate("/");
      }
    } catch (error) {
      console.error("Error creating post:", error);
      toast.error(error.response?.data?.message || "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen text-slate-100 py-12 px-4 relative overflow-hidden">
      {/* Glow */}
      <div className="absolute top-10 right-10 w-96 h-96 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none"></div>

      <div className="max-w-3xl mx-auto z-10 relative">
        <div className="mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
            Create a New Story
          </h1>
          <p className="text-slate-400 text-sm">
            Share your expertise, findings, or stories with the community.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title input */}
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
                disabled={loading}
                value={formData.title}
                onChange={handleChange}
                placeholder="Title of your article..."
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Category selection */}
            <div>
              <label htmlFor="category" className="block text-sm font-semibold text-slate-300 mb-2">
                Category
              </label>
              <select
                id="category"
                name="category"
                disabled={loading}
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
            
            {imagePreview ? (
              <div className="relative rounded-xl overflow-hidden aspect-video border border-slate-800 bg-slate-900">
                <img src={imagePreview} alt="Cover preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={handleRemoveImage}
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
                  disabled={loading}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <svg className="w-10 h-10 text-slate-500 group-hover:text-indigo-400 mb-3 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm font-semibold text-slate-300">Click to upload image</p>
                <p className="text-xs text-slate-500 mt-1">PNG, JPG, or WEBP up to 5MB</p>
              </div>
            )}
          </div>

          {/* Content editor */}
          <div className="glass rounded-2xl border border-slate-900 overflow-hidden">
            {/* Editor toolbar */}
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

            {/* Editor inputs */}
            <div className="p-6">
              {editorMode === "write" ? (
                <textarea
                  id="content"
                  name="content"
                  required
                  rows="12"
                  disabled={loading}
                  value={formData.content}
                  onChange={handleChange}
                  placeholder="Tell your story... Write paragraphs, use HTML tags like <b>, <i>, <h3>, etc."
                  className="w-full bg-transparent text-slate-100 placeholder-slate-650 resize-y focus:outline-none text-base sm:text-lg leading-relaxed font-sans"
                ></textarea>
              ) : (
                <div className="min-h-[300px] prose prose-invert prose-indigo max-w-none text-slate-350 leading-relaxed text-base sm:text-lg">
                  {formData.content ? (
                    // simple regex HTML parsing for basic markdown simulation if simple paragraphs
                    <div
                      dangerouslySetInnerHTML={{
                        __html: formData.content
                          .split("\n\n")
                          .map((para) => {
                            if (para.startsWith("<")) return para; // if raw html, render it
                            return `<p class="mb-4">${para.replace(/\n/g, "<br />")}</p>`;
                          })
                          .join(""),
                      }}
                    />
                  ) : (
                    <p className="text-slate-500 italic text-sm">Nothing to preview yet. Start typing in the Write tab.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Submit panel */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => navigate("/")}
              className="px-5 py-2.5 rounded-xl border border-slate-800 bg-slate-900 text-sm font-semibold hover:text-white hover:border-slate-700 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-indigo-650/20 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                  Publishing...
                </>
              ) : (
                "Publish Post"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;
