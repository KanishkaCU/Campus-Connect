import React, { useEffect, useState } from 'react';
import { supabase, Post } from '../lib/supabase';
import { PostCard } from './PostCard';
import { CreatePost } from './CreatePost';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Filter, TrendingUp, Clock, LogOut, User } from 'lucide-react';

export const Feed: React.FC = () => {
  const { profile, signOut } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');

  const categories = [
    { value: 'all', label: 'All Posts' },
    { value: 'notes', label: 'Study Notes' },
    { value: 'project', label: 'Projects' },
    { value: 'guidance', label: 'Guidance' },
    { value: 'question-paper', label: 'Question Papers' },
    { value: 'career', label: 'Career' },
    { value: 'skill', label: 'Skills' },
  ];

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    filterAndSortPosts();
  }, [posts, selectedCategory, sortBy]);

  const loadPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortPosts = () => {
    let filtered = posts;

    if (selectedCategory !== 'all') {
      filtered = posts.filter((post) => post.category === selectedCategory);
    }

    if (sortBy === 'popular') {
      filtered = [...filtered].sort((a, b) => {
        const scoreA = a.likes_count + a.rating_count * 2;
        const scoreB = b.likes_count + b.rating_count * 2;
        return scoreB - scoreA;
      });
    }

    setFilteredPosts(filtered);
  };

  const handlePostCreated = () => {
    loadPosts();
  };

  const handleLike = () => {
    loadPosts();
  };

  const handleRate = () => {
    loadPosts();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading community posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Campus Connect</h1>
                <p className="text-xs text-slate-500">Student Learning Hub</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {profile?.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-800">{profile?.full_name}</p>
                  <p className="text-xs text-slate-500">{profile?.year}</p>
                </div>
              </div>

              <button
                onClick={() => signOut()}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-6">
                <Filter className="w-5 h-5 text-slate-700" />
                <h2 className="font-bold text-slate-800">Filters</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">Sort By</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => setSortBy('recent')}
                      className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg transition-colors ${
                        sortBy === 'recent'
                          ? 'bg-blue-100 text-blue-700 font-medium'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      Recent
                    </button>
                    <button
                      onClick={() => setSortBy('popular')}
                      className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg transition-colors ${
                        sortBy === 'popular'
                          ? 'bg-blue-100 text-blue-700 font-medium'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <TrendingUp className="w-4 h-4" />
                      Popular
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-slate-700 mb-3">Category</h3>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <button
                        key={cat.value}
                        onClick={() => setSelectedCategory(cat.value)}
                        className={`w-full text-left px-4 py-2.5 rounded-lg transition-colors text-sm ${
                          selectedCategory === cat.value
                            ? 'bg-blue-100 text-blue-700 font-medium'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-800">
                  {selectedCategory === 'all' ? 'All Posts' : categories.find(c => c.value === selectedCategory)?.label}
                </h2>
                <p className="text-slate-600 mt-1">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} available
                </p>
              </div>

              <button
                onClick={() => setShowCreatePost(true)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
              >
                <Plus className="w-5 h-5" />
                New Post
              </button>
            </div>

            <div className="space-y-6">
              {filteredPosts.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">No posts yet</h3>
                  <p className="text-slate-600 mb-6">
                    Be the first to share knowledge with the community!
                  </p>
                  <button
                    onClick={() => setShowCreatePost(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Create First Post
                  </button>
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLike}
                    onRate={handleRate}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {showCreatePost && (
        <CreatePost
          onClose={() => setShowCreatePost(false)}
          onPostCreated={handlePostCreated}
        />
      )}
    </div>
  );
};
