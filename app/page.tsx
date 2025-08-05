'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { StudyPlanCard } from '@/components/StudyPlanCard';
import { useSupabase } from '@/components/SupabaseProvider';
import { supabase } from '@/lib/supabase';
import { StudyPlan, Video, Progress, Note } from '@/types';

export default function HomePage() {
  const { user, loading } = useSupabase();
  const [studyPlans, setStudyPlans] = useState<(StudyPlan & { videos: Video[]; progress?: Progress[]; notes?: Note[] })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [planToDelete, setPlanToDelete] = useState<StudyPlan | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchStudyPlans = useCallback(async () => {
    try {
      console.log('Fetching study plans for user:', user!.id);
      
      // First, try a simple query to test RLS
      const { data: simplePlans, error: simpleError } = await supabase
        .from('study_plans')
        .select('*')
        .order('created_at', { ascending: false });

      if (simpleError) {
        console.error('Simple query error:', simpleError);
        throw simpleError;
      }

      console.log('Simple query result:', simplePlans);

      // If simple query works, try the full query
      const { data: plans, error: plansError } = await supabase
        .from('study_plans')
        .select(`
          *,
          videos (*)
        `)
        .order('created_at', { ascending: false });

      if (plansError) {
        console.error('Full query error:', plansError);
        console.error('Error details:', {
          message: plansError.message,
          details: plansError.details,
          hint: plansError.hint
        });
        throw plansError;
      }

      // Fetch progress and notes for all videos in all plans
      const allVideoIds = plans?.flatMap((plan: any) => plan.videos?.map((video: any) => video.id) || []) || [];
      
      if (allVideoIds.length > 0) {
        // Fetch progress data
        const { data: progressData, error: progressError } = await supabase
          .from('progress')
          .select('*')
          .eq('user_id', user!.id)
          .in('video_id', allVideoIds);

        if (progressError) {
          console.error('Progress query error:', progressError);
        }

        // Fetch notes data
        const { data: notesData, error: notesError } = await supabase
          .from('notes')
          .select('*')
          .eq('user_id', user!.id)
          .in('video_id', allVideoIds);

        if (notesError) {
          console.error('Notes query error:', notesError);
        }

        // Attach progress and notes to their respective plans
        const plansWithData = plans?.map((plan: any) => ({
          ...plan,
          progress: progressData?.filter((progress: any) => 
            plan.videos?.some((video: any) => video.id === progress.video_id)
          ) || [],
          notes: notesData?.filter((note: any) => 
            plan.videos?.some((video: any) => video.id === note.video_id)
          ) || []
        })) || [];
        
        console.log('Fetched study plans with progress and notes:', plansWithData);
        setStudyPlans(plansWithData);
        return;
      }

      console.log('Fetched study plans:', plans);
      setStudyPlans(plans || []);
    } catch (error) {
      console.error('Error fetching study plans:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && !loading) {
      fetchStudyPlans();
    } else if (!loading && !user) {
      setIsLoading(false);
    }
  }, [user, loading, fetchStudyPlans]);

  // Refresh data when the page becomes visible (user navigates back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && user && !loading) {
        console.log('Page became visible, refreshing data...');
        fetchStudyPlans();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, loading, fetchStudyPlans]);

  // Real-time subscription for progress updates
  useEffect(() => {
    if (!user) return;

    // Subscribe to progress changes
    const progressSubscription = supabase
      .channel('progress-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'progress',
          filter: `user_id=eq.${user.id}`
        },
        (payload: any) => {
          console.log('Progress change detected:', payload);
          // Refresh study plans to get updated progress
          fetchStudyPlans();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(progressSubscription);
    };
  }, [user, fetchStudyPlans]);

  const handleRefresh = () => {
    setIsLoading(true);
    fetchStudyPlans();
  };

  const handleDeletePlan = (planId: string) => {
    const plan = studyPlans.find(p => p.id === planId);
    if (plan) {
      setPlanToDelete(plan);
      setShowDeleteConfirm(true);
    }
  };

  const confirmDelete = async () => {
    if (!planToDelete || !user) return;

    try {
      setIsDeleting(true);
      
      // Delete the study plan (cascade will handle videos, progress, notes, and sessions)
      const { error } = await supabase
        .from('study_plans')
        .delete()
        .eq('id', planToDelete.id)
        .eq('user_id', user.id);

      if (error) throw error;

      // Remove from local state
      setStudyPlans(prev => prev.filter(p => p.id !== planToDelete.id));
      
      // Close modal
      setShowDeleteConfirm(false);
      setPlanToDelete(null);
    } catch (error) {
      console.error('Error deleting study plan:', error);
      alert('Failed to delete study plan. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading || isLoading) {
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

  if (!user) {
    return (
      <div className="min-h-screen bg-[#000000]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-[#ffffff] mb-4">
              Welcome to StudyTube
            </h1>
            <p className="text-xl text-[#cccccc] mb-8">
              Organize and track your YouTube learning journey
            </p>
            <Link href="/login" className="btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
          </div>
        </div>
      </div>
    );
  }

      return (
      <div className="min-h-screen bg-[#000000]">
      <Header />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#ffffff]">My Study Plans</h1>
            <p className="text-[#cccccc] mt-2">
              {studyPlans.length} plan{studyPlans.length !== 1 ? 's' : ''} created
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button
              onClick={handleRefresh}
              className="btn-secondary"
              disabled={isLoading}
            >
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link href="/create" className="btn-primary">
              + Create New Study Plan
            </Link>
          </div>
        </div>

        {studyPlans.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-[#222222] rounded-full mx-auto mb-4 flex items-center justify-center">
              <svg className="w-12 h-12 text-[#888888]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-[#ffffff] mb-2">
              No study plans yet
            </h3>
            <p className="text-[#cccccc] mb-6">
              Create your first study plan to start organizing your YouTube learning
            </p>
            <Link href="/create" className="btn-primary">
              Create Your First Plan
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studyPlans.map((plan) => (
              <div key={plan.id}>
                <StudyPlanCard plan={plan} onDelete={handleDeletePlan} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && planToDelete && (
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
                Are you sure you want to delete "{planToDelete.title}"? This action cannot be undone and will permanently remove:
              </p>
              
              <ul className="text-left text-sm text-[#cccccc] mb-6 space-y-1">
                <li>• All videos in this plan</li>
                <li>• Your progress and notes</li>
                <li>• Study session history</li>
              </ul>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setPlanToDelete(null);
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg font-medium transition-colors"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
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