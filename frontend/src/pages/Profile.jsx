import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../service/api";
import { toast } from "react-hot-toast";

const Profile = () => {
  const { user, updateProfile, changePassword, deleteProfile } = useAuth();
  const navigate = useNavigate();

  // Edit profile state
  const [profileData, setProfileData] = useState({ username: "", email: "" });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Change password state
  const [passwordData, setPasswordData] = useState({ oldPassword: "", newPassword: "" });
  const [changingPass, setChangingPass] = useState(false);

  // User posts state
  const [myPosts, setMyPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  // Active sub-tab: 'posts', 'edit', 'password', 'danger'
  const [activeTab, setActiveTab] = useState("posts");

  useEffect(() => {
    if (user) {
      setProfileData({ username: user.name || "", email: user.email || "" });
      setAvatarPreview(user.userImage);
      fetchUserPosts();
    }
  }, [user]);

  const fetchUserPosts = async () => {
    if (!user) return;
    try {
      setLoadingPosts(true);
      const res = await api.get(`/posts/user/${user._id}`);
      if (res.data?.success) {
        setMyPosts(res.data.data || []);
      }
    } catch (error) {
      console.error("Error loading user posts:", error);
      toast.error("Failed to load your articles.");
    } finally {
      setLoadingPosts(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileData.username || !profileData.email) return;

    try {
      setUpdatingProfile(true);
      const postData = new FormData();
      postData.append("username", profileData.username);
      postData.append("email", profileData.email);
      if (avatar) {
        postData.append("avatar", avatar);
      }

      const result = await updateProfile(postData);
      if (result.success) {
        setAvatar(null);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordData.oldPassword || !passwordData.newPassword) return;
    if (passwordData.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (passwordData.oldPassword === passwordData.newPassword) {
      toast.error("New password cannot be the same as old password.");
      return;
    }

    try {
      setChangingPass(true);
      const result = await changePassword(passwordData.oldPassword, passwordData.newPassword);
      if (result.success) {
        setPasswordData({ oldPassword: "", newPassword: "" });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setChangingPass(false);
    }
  };

  const handleAccountDeleteSubmit = async () => {
    const doubleCheck = window.confirm(
      "WARNING: This will permanently delete your account and all of your posts and comments. This cannot be undone. Are you absolutely sure?"
    );
    if (!doubleCheck) return;

    try {
      const result = await deleteProfile();
      if (result.success) {
        navigate("/");
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handlePostDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await api.delete(`/posts/${postId}`);
      if (res.data?.success) {
        setMyPosts((prev) => prev.filter((p) => p._id !== postId));
        toast.success("Post deleted.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete post.");
    }
  };

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "short", day: "numeric" };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  if (!user) return null;

  return (
    <div className="bg-slate-950 min-h-screen text-white py-12 px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Profile Card Header */}
        <div className="glass rounded-2xl border border-slate-900 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            <img
              src={user.userImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
              alt={user.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-indigo-500 shadow-xl"
            />
          </div>

          <div className="text-center sm:text-left">
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-full uppercase">
              Author Account
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-2 capitalize">{user.name}</h2>
            <p className="text-slate-400 text-sm mt-0.5">{user.email}</p>
            <p className="text-xs text-slate-500 mt-2">Member since {formatDate(user.createdAt)}</p>
          </div>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Navigation Sub-menu */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="glass rounded-2xl border border-slate-900 p-4 flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-1.5">
              <button
                onClick={() => setActiveTab("posts")}
                className={`flex-grow lg:flex-grow-0 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all text-left whitespace-nowrap ${
                  activeTab === "posts" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                My Stories ({myPosts.length})
              </button>
              <button
                onClick={() => setActiveTab("edit")}
                className={`flex-grow lg:flex-grow-0 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all text-left whitespace-nowrap ${
                  activeTab === "edit" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                Edit Profile
              </button>
              <button
                onClick={() => setActiveTab("password")}
                className={`flex-grow lg:flex-grow-0 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all text-left whitespace-nowrap ${
                  activeTab === "password" ? "bg-indigo-600 text-white" : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                Change Password
              </button>
              <button
                onClick={() => setActiveTab("danger")}
                className={`flex-grow lg:flex-grow-0 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all text-left whitespace-nowrap ${
                  activeTab === "danger" ? "bg-rose-500/10 text-rose-400 hover:bg-rose-500/20" : "text-slate-450 hover:bg-slate-900"
                }`}
              >
                Danger Zone
              </button>
            </div>
          </div>

          {/* Subpage Contents */}
          <div className="flex-grow w-full">
            {activeTab === "posts" && (
              <div className="space-y-6">
                <h3 className="text-xl font-bold tracking-tight text-white mb-4">My Articles</h3>
                
                {loadingPosts ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="glass rounded-xl border border-slate-900 h-40 animate-pulse"></div>
                    ))}
                  </div>
                ) : myPosts.length === 0 ? (
                  <div className="glass rounded-xl border border-slate-900 p-8 text-center">
                    <p className="text-slate-450 text-sm mb-4">You haven't written any stories yet.</p>
                    <Link
                      to="/posts/create"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg shadow transition-colors"
                    >
                      Write Your First Story
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myPosts.map((post) => (
                      <div
                        key={post._id}
                        className="glass rounded-xl border border-slate-900 overflow-hidden flex flex-col hover:border-slate-800 transition-all duration-200"
                      >
                        <div className="flex gap-4 p-4 items-start">
                          {post.image && (
                            <img
                              src={post.image}
                              alt={post.title}
                              className="w-20 h-20 rounded-lg object-cover bg-slate-900 flex-shrink-0"
                            />
                          )}
                          <div className="flex-grow min-w-0">
                            <span className="text-[10px] uppercase font-semibold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                              {post.category}
                            </span>
                            <h4 className="font-semibold text-white mt-2 mb-1 truncate text-base hover:text-indigo-400">
                              <Link to={`/posts/${post._id}`}>{post.title}</Link>
                            </h4>
                            <p className="text-[10px] text-slate-500">Created on {formatDate(post.createdAt)}</p>
                          </div>
                        </div>
                        
                        <div className="mt-auto px-4 py-2.5 bg-slate-925/80 border-t border-slate-900/60 flex items-center justify-between text-xs">
                          <Link to={`/posts/${post._id}`} className="text-indigo-400 hover:text-indigo-300 font-semibold">
                            View Article
                          </Link>
                          
                          <div className="flex gap-3">
                            <Link
                              to={`/posts/edit/${post._id}`}
                              className="text-slate-400 hover:text-white transition-colors"
                            >
                              Edit
                            </Link>
                            <button
                              onClick={() => handlePostDelete(post._id)}
                              className="text-rose-450 hover:text-rose-450 font-medium transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "edit" && (
              <div className="glass rounded-2xl border border-slate-900 p-6 sm:p-8 space-y-6">
                <h3 className="text-xl font-bold tracking-tight text-white mb-4">Edit Profile Info</h3>
                
                <form onSubmit={handleProfileSubmit} className="space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="relative group w-20 h-20 rounded-full overflow-hidden border border-slate-800 bg-slate-900">
                      <img
                        src={avatarPreview || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                      <label htmlFor="edit-avatar-upload" className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                        <span className="text-[10px] text-white text-center">Change</span>
                      </label>
                      <input
                        id="edit-avatar-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        disabled={updatingProfile}
                        className="hidden"
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-350">Profile Photo</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Click image to upload new avatar</p>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-2">
                      Username
                    </label>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      disabled={updatingProfile}
                      value={profileData.username}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-2.5 bg-slate-905 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                      Email Address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      disabled={updatingProfile}
                      value={profileData.email}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-2.5 bg-slate-905 border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={updatingProfile}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-sm shadow transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      {updatingProfile ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                          Saving Changes...
                        </>
                      ) : (
                        "Save Profile"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === "password" && (
              <div className="glass rounded-2xl border border-slate-900 p-6 sm:p-8">
                <h3 className="text-xl font-bold tracking-tight text-white mb-4">Change Password</h3>
                
                <form onSubmit={handlePasswordSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="oldPassword" className="block text-sm font-medium text-slate-300 mb-2">
                      Old Password
                    </label>
                    <input
                      id="oldPassword"
                      name="oldPassword"
                      type="password"
                      required
                      disabled={changingPass}
                      value={passwordData.oldPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                      placeholder="Enter your old password"
                      className="w-full px-4 py-2.5 bg-slate-905 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>

                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-slate-300 mb-2">
                      New Password
                    </label>
                    <input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      required
                      disabled={changingPass}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="w-full px-4 py-2.5 bg-slate-905 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={changingPass}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-sm shadow transition-all disabled:opacity-50 flex items-center gap-2"
                    >
                      {changingPass ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                          Updating Password...
                        </>
                      ) : (
                        "Update Password"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === "danger" && (
              <div className="glass rounded-2xl border border-rose-500/10 p-6 sm:p-8 space-y-6">
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-rose-500 mb-2">Delete Your Account</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Once you delete your account, there is no going back. All of your personal details, profile avatar, comments, and posts will be deleted from our database and Cloudinary storage permanently.
                  </p>
                </div>

                <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-xl">
                  <h4 className="text-sm font-semibold text-rose-400 flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Warning: Irreversible action
                  </h4>
                  <p className="text-xs text-slate-450 mt-1 leading-relaxed">
                    Deleting your account will delete {myPosts.length} posts and all corresponding data. Please proceed with extreme caution.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleAccountDeleteSubmit}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-lg text-sm shadow hover:shadow-rose-600/20 transition-all flex items-center gap-2"
                  >
                    Delete Account Permanently
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
