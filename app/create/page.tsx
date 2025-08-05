'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { VideoInputItem } from '@/components/VideoInputItem';
import { PlaylistInputItem } from '@/components/PlaylistInputItem';
import { DraggableVideoList } from '@/components/DraggableVideoList';
import { useSupabase } from '@/components/SupabaseProvider';
import { supabase } from '@/lib/supabase';
import { Video, DraggableVideo } from '@/types';

export default function CreatePage() {
  const { user, loading } = useSupabase();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videos, setVideos] = useState<DraggableVideo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'video' | 'playlist'>('video');

  // Check if environment variables are set
  const isEnvConfigured = process.env.NEXT_PUBLIC_SUPABASE_URL && 
                         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
                         process.env.NEXT_PUBLIC_SUPABASE_URL !== 'your_supabase_project_url' &&
                         process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY !== 'your_supabase_anon_key';

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleAddVideo = (video: DraggableVideo) => {
    setVideos(prev => [...prev, { ...video, order_index: prev.length }]);
  };

  const handleAddVideosFromPlaylist = (playlistVideos: DraggableVideo[]) => {
    setVideos(prev => [...prev, ...playlistVideos.map((video, index) => ({ 
      ...video, 
      order_index: prev.length + index 
    }))]);
  };

  const handleDeleteVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const handleVideosChange = (newVideos: DraggableVideo[]) => {
    setVideos(newVideos);
  };

  const handleSavePlan = async () => {
    if (!user) return;
    
    if (!title.trim()) {
      setError('Please enter a plan title');
      return;
    }

    if (videos.length === 0) {
      setError('Please add at least one video');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      console.log('Creating study plan with:', { title, description, videosCount: videos.length });
      
      // Create study plan
      const { data: plan, error: planError } = await supabase
        .from('study_plans')
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim() || null,
        })
        .select()
        .single();

      if (planError) {
        console.error('Plan creation error:', planError);
        throw planError;
      }

      console.log('Study plan created:', plan);

      // Create videos
      const videosToInsert = videos.map((video, index) => ({
        study_plan_id: plan.id,
        video_url: video.video_url,
        video_id: video.video_id,
        title: video.title,
        thumbnail_url: video.thumbnail_url,
        duration: video.duration,
        order_index: index,
      }));

      console.log('Inserting videos:', videosToInsert);

      const { error: videosError } = await supabase
        .from('videos')
        .insert(videosToInsert);

      if (videosError) {
        console.error('Videos insertion error:', videosError);
        throw videosError;
      }

      console.log('Videos inserted successfully');

      // Redirect to home page to see if the plan appears in the dashboard
      router.push('/');
    } catch (error: any) {
      console.error('Save plan error:', error);
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-[#cccccc]">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isEnvConfigured) {
    return (
      <div className="min-h-screen bg-[#000000]">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-red-900/20 border border-red-800 rounded-2xl p-8">
                          <div className="text-center">
                <h1 className="text-2xl font-bold text-red-100 mb-4">
                  Configuration Required
                </h1>
                <p className="text-red-300 mb-6">
                  StudyTube needs to be configured with your Supabase and YouTube API credentials.
                </p>
                <div className="bg-[#1a1a1a] rounded-lg p-6 text-left">
                  <h3 className="font-semibold text-[#ffffff] mb-3">To fix this:</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-[#cccccc]">
                    <li>Create a <code className="bg-[#222222] px-1 rounded">.env.local</code> file in the project root</li>
                    <li>Add your Supabase URL and API key</li>
                    <li>Add your YouTube Data API key</li>
                    <li>Restart the development server</li>
                  </ol>
                  <div className="mt-4 p-3 bg-[#111111] rounded text-xs font-mono text-[#ffffff]">
                    NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url<br/>
                    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key<br/>
                    NEXT_PUBLIC_YOUTUBE_API_KEY=your_youtube_api_key
                  </div>
                </div>
              </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000]">
      <Header />
      
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#ffffff]">Create New Study Plan</h1>
            <p className="text-[#cccccc] mt-2">Organize your YouTube learning journey</p>
          </div>
          
          <Link href="/" className="btn-secondary">
            ← Back to Home
          </Link>
        </div>

        <div className="bg-[#1a1a1a] rounded-2xl shadow-lg p-8 border border-[#1a1a1a]">
          <form className="space-y-8">
            {/* Plan Details */}
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-[#ffffff]">Plan Details</h2>
              
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-[#cccccc] mb-2">
                  Plan Title *
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
                  required
                  className="input-field w-full"
                  placeholder="e.g., React Fundamentals Course"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-[#cccccc] mb-2">
                  Description (Optional)
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
                  rows={3}
                  className="input-field w-full resize-none"
                  placeholder="Describe what you'll learn in this plan..."
                />
              </div>
            </div>

            {/* YouTube Videos */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-[#ffffff]">YouTube Videos</h2>
                <span className="text-sm text-[#888888]">
                  {videos.length} video{videos.length !== 1 ? 's' : ''} added
                </span>
              </div>

              {/* Add Video/Playlist Tabs */}
              <div className="border-b border-[#1a1a1a]">
                <nav className="-mb-px flex space-x-8">
                  <button
                    type="button"
                    onClick={() => setActiveTab('video')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'video'
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-[#888888] hover:text-[#cccccc] hover:border-[#222222]'
                    }`}
                  >
                    Add Single Video
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('playlist')}
                    className={`py-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'playlist'
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-[#888888] hover:text-[#cccccc] hover:border-[#222222]'
                    }`}
                  >
                    Add Playlist
                  </button>
                </nav>
              </div>

              {/* Add Video/Playlist Form */}
              {activeTab === 'video' ? (
                <VideoInputItem onSave={handleAddVideo} />
              ) : (
                <PlaylistInputItem onAddVideos={handleAddVideosFromPlaylist} />
              )}

              {/* Video List */}
              {videos.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-[#ffffff]">Added Videos</h3>
                    <p className="text-sm text-[#888888]">
                      Drag and drop to reorder videos
                    </p>
                  </div>
                  
                  <DraggableVideoList
                    videos={videos}
                    onVideosChange={handleVideosChange}
                    onDeleteVideo={handleDeleteVideo}
                  />
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-[#1a1a1a]">
              <Link href="/" className="btn-secondary">
                Cancel
              </Link>
              
              <button
                type="button"
                onClick={handleSavePlan}
                disabled={isLoading || !title.trim() || videos.length === 0}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Plan...
                  </div>
                ) : (
                  'Save Study Plan'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 