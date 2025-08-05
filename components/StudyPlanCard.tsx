'use client';

import Link from 'next/link';
import Image from 'next/image';
import { StudyPlan, Video, Progress, Note } from '@/types';
import { calculatePlanProgress, calculateTotalDuration, getThumbnailUrl } from '@/lib/utils';

interface StudyPlanCardProps {
  plan: StudyPlan & { videos: Video[]; progress?: Progress[]; notes?: Note[] };
  onDelete?: (planId: string) => void;
}

export function StudyPlanCard({ plan, onDelete }: StudyPlanCardProps) {
  const { completed, total, percentage } = calculatePlanProgress(plan.videos, plan.progress || []);
  const totalDuration = calculateTotalDuration(plan.videos);
  const thumbnailUrl = getThumbnailUrl(plan.videos);

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) {
      onDelete(plan.id);
    }
  };

  return (
    <Link href={`/plan/${plan.id}`}>
      <div className="card cursor-pointer group relative">
        {/* Delete Button - appears on hover */}
        {onDelete && (
          <button
            onClick={handleDeleteClick}
            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"
            title="Delete study plan"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
        <div className="relative aspect-video mb-4 rounded-xl overflow-hidden bg-[#222222]">
          <Image
            src={thumbnailUrl}
            alt={plan.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-200"
          />
          {total > 0 && (
            <div className="absolute bottom-2 left-2 right-2">
              <div className="bg-black bg-opacity-50 rounded-lg p-2">
                <div className="flex justify-between text-white text-xs mb-1">
                  <span>Progress</span>
                  <span>{completed}/{total} videos</span>
                </div>
                <div className="w-full bg-[#444444] rounded-full h-1">
                  <div
                    className="bg-green-500 h-1 rounded-full transition-all duration-300"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-[#ffffff] line-clamp-2">
            {plan.title}
          </h3>
          
          {plan.description && (
            <p className="text-sm text-gray-600 dark:text-[#cccccc] line-clamp-2">
              {plan.description}
            </p>
          )}

                      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-[#888888]">
            <span>Total: {totalDuration}</span>
            <div className="flex items-center space-x-4">
              <span>{total} videos</span>
              {plan.notes && plan.notes.length > 0 && (
                <span className="text-blue-600 dark:text-blue-400">
                  📝 {plan.notes.length} notes
                </span>
              )}
            </div>
          </div>

          <div className="pt-2">
            <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">
              Open Plan →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
} 