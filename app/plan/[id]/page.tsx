'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { Sidebar } from '@/components/Sidebar';
import { StudyTimer } from '@/components/StudyTimer';
import { Notes } from '@/components/Notes';
import { QuickNotes } from '@/components/QuickNotes';
import { useSupabase } from '@/components/SupabaseProvider';
import { supabase } from '@/lib/supabase';
import { StudyPlan, Video, Progress, StudySession } from '@/types';
import { sortVideosByOrder } from '@/lib/utils';

export default function PlanPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading } = useSupabase();
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [currentVideo, setCurrentVideo] = useState<Video | null>(null);
  const [currentProgress, setCurrentProgress] = useState<Progress | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notesRefreshTrigger, setNotesRefreshTrigger] = useState(0);
  const [optimisticNote, setOptimisticNote] = useState<Note | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
      return;
    }

    if (user && id) {
      fetchPlanData();
    }
  }, [user, loading, id, router]);

  const fetchPlanData = async () => {
    try {
      // Fetch study plan
      const { data: plan, error: planError } = await supabase
        .from('study_plans')
        .select('*')
        .eq('id', id)
        .eq('user_id', user!.id)
        .single();

      if (planError) throw planError;
      setStudyPlan(plan);

      // Fetch videos
      const { data: videosData, error: videosError } = await supabase
        .from('videos')
        .select('*')
        .eq('study_plan_id', id)
        .order('order_index', { ascending: true });

      if (videosError) throw videosError;
      setVideos(videosData || []);

      // Fetch progress
      const { data: progressData, error: progressError } = await supabase
        .from('progress')
        .select('*')
        .eq('user_id', user!.id)
        .in('video_id', videosData?.map((v: Video) => v.id) || []);

      if (progressError) throw progressError;
      setProgress(progressData || []);

      // Set current video (first video or next incomplete video)
      const sortedVideos = sortVideosByOrder(videosData || []);
      const nextIncompleteVideo = sortedVideos.find(video => {
        const videoProgress = progressData?.find((p: Progress) => p.video_id === video.id);
        return !videoProgress?.completed;
      });
      
      setCurrentVideo(nextIncompleteVideo || sortedVideos[0] || null);
      
      if (nextIncompleteVideo || sortedVideos[0]) {
        const videoProgress = progressData?.find((p: Progress) => p.video_id === (nextIncompleteVideo || sortedVideos[0])!.id);
        setCurrentProgress(videoProgress || null);
      }

    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVideoSelect = (video: Video) => {
    setCurrentVideo(video);
    const videoProgress = progress.find(p => p.video_id === video.id);
    setCurrentProgress(videoProgress || null);
    setCurrentTime(0); // Reset time when switching videos
  };

  const handleVideoEnd = () => {
    if (!currentVideo) return;

    const sortedVideos = sortVideosByOrder(videos);
    const currentIndex = sortedVideos.findIndex(v => v.id === currentVideo.id);
    const nextVideo = sortedVideos[currentIndex + 1];

    if (nextVideo) {
      setCurrentVideo(nextVideo);
      const nextProgress = progress.find(p => p.video_id === nextVideo.id);
      setCurrentProgress(nextProgress || null);
    }
  };

  const handleProgressUpdate = (updatedProgress: Progress) => {
    setProgress(prev => {
      const filtered = prev.filter(p => p.video_id !== updatedProgress.video_id);
      return [...filtered, updatedProgress];
    });
    setCurrentProgress(updatedProgress);
  };

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time);
  };

  const handleNoteClick = (timestamp: number) => {
    // This would seek the video to the timestamp
    // For now, we'll just log it since we don't have direct control over the YouTube iframe
    console.log('Seek to timestamp:', timestamp);
  };

  const handleNoteAdded = () => {
    // Trigger a refresh of the notes component
    setNotesRefreshTrigger(prev => prev + 1);
    // Clear optimistic note after successful save
    setOptimisticNote(null);
  };

  const handleOptimisticNoteAdd = (note: Note) => {
    // Add optimistic note for immediate display
    setOptimisticNote(note);
  };

  const handleSessionEnd = async (duration: number, pausedSeconds: number, pauseCount: number) => {
    if (!user || !studyPlan) return;

    try {
      await supabase
        .from('study_sessions')
        .insert({
          user_id: user.id,
          study_plan_id: studyPlan.id,
          duration_seconds: duration,
          paused_seconds: pausedSeconds,
          pause_count: pauseCount,
          ended_at: new Date().toISOString(),
        });
    } catch (error) {
      console.error('Error saving study session:', error);
    }
  };

  const handleDeletePlan = async () => {
    if (!user || !studyPlan) return;

    try {
      setIsDeleting(true);
      
      // Delete the study plan (cascade will handle videos, progress, notes, and sessions)
      const { error } = await supabase
        .from('study_plans')
        .delete()
        .eq('id', studyPlan.id)
        .eq('user_id', user.id);

      if (error) throw error;

      // Redirect to home page after successful deletion
      router.push('/');
    } catch (error) {
      console.error('Error deleting study plan:', error);
      setError('Failed to delete study plan. Please try again.');
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-[#000000]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-[#cccccc]">Loading study plan...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !studyPlan) {
    return (
      <div className="min-h-screen bg-[#000000]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#ffffff] mb-4">Study Plan Not Found</h1>
            <p className="text-[#cccccc] mb-6">{error || 'The study plan you\'re looking for doesn\'t exist.'}</p>
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="min-h-screen bg-[#000000]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#ffffff] mb-4">No Videos Found</h1>
            <p className="text-[#cccccc] mb-6">This study plan doesn't have any videos yet.</p>
            <Link href="/" className="btn-primary">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000]">
      <Header />
      
      <div className="flex h-[calc(100vh-80px)] overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          videos={videos}
          progress={progress}
          currentVideoId={currentVideo?.id || ''}
          onVideoSelect={handleVideoSelect}
          studyPlanTitle={studyPlan.title}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#111111] border-b border-[#1a1a1a] px-4 py-2">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <h1 className="text-sm font-medium text-[#ffffff] truncate">{studyPlan.title}</h1>
                {studyPlan.description && (
                  <p className="text-xs text-[#cccccc] truncate">{studyPlan.description}</p>
                )}
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-medium transition-colors"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
                <Link href="/" className="btn-secondary px-3 py-1 text-xs">
                  ← Home
                </Link>
              </div>
            </div>
          </div>

          {/* Video Player Area */}
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 p-4 overflow-y-auto scrollbar-auto-hide">
              {currentVideo ? (
                <>
                  <YouTubePlayer
                    video={currentVideo}
                    onVideoEnd={handleVideoEnd}
                    onProgressUpdate={handleProgressUpdate}
                    initialProgress={currentProgress || undefined}
                    onTimeUpdate={handleTimeUpdate}
                  />
                  
                  {/* Notes Section */}
                  <div className="mt-4">
                    <Notes
                      videoId={currentVideo.id}
                      currentTime={currentTime}
                      onNoteClick={handleNoteClick}
                      refreshTrigger={notesRefreshTrigger}
                      optimisticNote={optimisticNote}
                    />
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-[#cccccc]">Select a video to start learning</p>
                </div>
              )}
            </div>

            {/* Study Timer Sidebar */}
            <div className="w-80 bg-[#1a1a1a] border-l border-[#1a1a1a] flex flex-col">
              {/* Fixed Study Timer */}
              <div className="p-6 border-b border-[#1a1a1a]">
                <StudyTimer onSessionEnd={handleSessionEnd} />
              </div>
              
              {/* Quick Notes Section */}
              {currentVideo && (
                <QuickNotes
                  videoId={currentVideo.id}
                  currentTime={currentTime}
                  onNoteAdded={handleNoteAdded}
                  onOptimisticNoteAdd={handleOptimisticNoteAdd}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1a] rounded-lg p-6 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-red-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              
              <h3 className="text-lg font-semibold text-[#ffffff] mb-2">
                Delete Study Plan
              </h3>
              
              <p className="text-[#cccccc] mb-6">
                Are you sure you want to delete "{studyPlan.title}"? This action cannot be undone and will permanently remove:
              </p>
              
              <ul className="text-left text-sm text-[#cccccc] mb-6 space-y-1">
                <li>• All videos in this plan</li>
                <li>• Your progress and notes</li>
                <li>• Study session history</li>
              </ul>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-medium transition-colors"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeletePlan}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete Plan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 