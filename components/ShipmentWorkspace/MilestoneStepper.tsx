'use client';
import React from 'react';

interface Milestone {
  id: string;
  name: string;
  status: string;
  completed_at: string | null;
  sequence_number: number;
}

interface MilestoneStepperProps {
  milestones: Milestone[];
}

export function MilestoneStepper({ milestones }: MilestoneStepperProps) {
  if (!milestones.length) return null;

  const currentIdx = milestones.findIndex(m => m.status === 'Pending') - 1;
  const activeMilestoneIdx = currentIdx < 0 ? milestones.length - 1 : currentIdx;

  return (
    <div className="px-6 py-4 border-b border-slate-800 overflow-x-auto">
      <div className="flex items-center min-w-max gap-0">
        {milestones.map((ms, idx) => {
          const isCompleted = ms.status === 'Completed';
          const isActive = idx === activeMilestoneIdx;
          const isFuture = !isCompleted && !isActive;
          return (
            <React.Fragment key={ms.id}>
              <div className="flex flex-col items-center gap-1.5">
                {/* Circle */}
                <div className={`relative w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCompleted ? 'bg-emerald-500 border-emerald-500' :
                  isActive ? 'bg-blue-500 border-blue-500 ring-4 ring-blue-500/20' :
                  'bg-slate-800 border-slate-700'
                }`}>
                  {isCompleted ? (
                    <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : isActive ? (
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-slate-600" />
                  )}
                </div>
                {/* Label */}
                <span className={`text-xs whitespace-nowrap max-w-20 text-center leading-tight ${
                  isCompleted ? 'text-emerald-400' : isActive ? 'text-blue-400 font-semibold' : 'text-slate-600'
                }`}>
                  {ms.name}
                </span>
              </div>
              {/* Connector */}
              {idx < milestones.length - 1 && (
                <div className={`h-0.5 w-8 mx-1 mb-5 flex-shrink-0 transition-colors ${
                  milestones[idx + 1]?.status === 'Completed' || isCompleted ? 'bg-emerald-500' : 'bg-slate-700'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
