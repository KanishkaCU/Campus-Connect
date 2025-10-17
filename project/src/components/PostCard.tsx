import React, { useState, useEffect } from 'react';
import { Post, supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Heart, Star, MessageCircle, FileText, Calendar, Tag } from 'lucide-react';
import { Comments } from './Comments';

type PostCardProps = {
  post: Post;
  onLike: (postId: string) => void;
  onRate: (postId: string, rating: number) => void;
};

export const PostCard: React.FC<PostCardProps> = ({ post, onLike, onRate }) => {
  const { user } = useAuth();
  const [hasLiked, setHasLiked] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [showRating, setShowRating] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(0);

  useEffect(() => {
    checkUserInteractions();
    loadCommentCount();
  }, [post.id, user]);

  const checkUserInteractions = async () => {
    if (!user) return;

    const { data: like } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', post.id)
      .eq('user_id', user.id)
      .maybeSingle();

    setHasLiked(!!like);

    const { data: rating } = await supabase
      .from('ratings')
      .select('rating')
      .eq('post_id', post.id)
      .eq('user_id', user.id)
      .maybeSingle();

    setUserRating(rating?.rating || 0);
  };

  const loadCommentCount = async () => {
    const { count } = await supabase
      .from('comments')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', post.id);

    setCommentCount(count || 0);
  };

  const handleLike = async () => {
    if (!user) return;

    if (hasLiked) {
      await supabase.from('likes').delete().eq('post_id', post.id).eq('user_id', user.id);
      setHasLiked(false);
    } else {
      await supabase.from('likes').insert({ post_id: post.id, user_id: user.id });
      setHasLiked(true);
    }
    onLike(post.id);
  };

  const handleRate = async (rating: number) => {
    if (!user) return;

    if (userRating > 0) {
      await supabase
        .from('ratings')
        .update({ rating })
        .eq('post_id', post.id)
        .eq('user_id', user.id);
    } else {
      await supabase.from('ratings').insert({ post_id: post.id, user_id: user.id, rating });
    }

    setUserRating(rating);
    setShowRating(false);
    onRate(post.id, rating);
  };

  const averageRating = post.rating_count > 0 ? post.rating_sum / post.rating_count : 0;

  const categoryColors: Record<string, string> = {
    notes: 'bg-blue-100 text-blue-700',
    project: 'bg-green-100 text-green-700',
    guidance: 'bg-amber-100 text-amber-700',
    'question-paper': 'bg-rose-100 text-rose-700',
    career: 'bg-violet-100 text-violet-700',
    skill: 'bg-teal-100 text-teal-700',
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
            {post.profiles?.full_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{post.profiles?.full_name}</h3>
            <p className="text-sm text-slate-500">
              {post.profiles?.year} • {post.profiles?.major}
            </p>
          </div>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            categoryColors[post.category] || 'bg-slate-100 text-slate-700'
          }`}
        >
          {post.category.replace('-', ' ')}
        </span>
      </div>

      <h2 className="text-xl font-bold text-slate-900 mb-2">{post.title}</h2>
      <p className="text-slate-700 mb-4 leading-relaxed">{post.content}</p>

      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-xs"
            >
              <Tag className="w-3 h-3" />
              {tag}
            </span>
          ))}
        </div>
      )}

      {post.file_urls && post.file_urls.length > 0 && (
        <div className="mb-4 space-y-2">
          {post.file_urls.map((file, idx) => (
            <a
              key={idx}
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <FileText className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-slate-700">{file.name}</span>
              <span className="text-xs text-slate-500 ml-auto">
                {(file.size / 1024).toFixed(1)} KB
              </span>
            </a>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1 text-xs text-slate-500 mb-4">
        <Calendar className="w-3.5 h-3.5" />
        {new Date(post.created_at).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </div>

      <div className="flex items-center gap-6 pt-4 border-t border-slate-100">
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 transition-colors ${
            hasLiked ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`w-5 h-5 ${hasLiked ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">{post.likes_count}</span>
        </button>

        <div className="relative">
          <button
            onClick={() => setShowRating(!showRating)}
            className="flex items-center gap-2 text-slate-600 hover:text-amber-600 transition-colors"
          >
            <Star className={`w-5 h-5 ${userRating > 0 ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span className="text-sm font-medium">
              {averageRating > 0 ? averageRating.toFixed(1) : '0.0'} ({post.rating_count})
            </span>
          </button>

          {showRating && (
            <div className="absolute bottom-full mb-2 left-0 bg-white rounded-lg shadow-lg border border-slate-200 p-3 flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => handleRate(rating)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      rating <= userRating
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 text-slate-600 hover:text-blue-600 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{commentCount}</span>
        </button>
      </div>

      {showComments && <Comments postId={post.id} />}
    </div>
  );
};
