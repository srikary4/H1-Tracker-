import React from 'react';
import { CurriculumTopic } from '../types';
import { GraduationCap, CheckCircle2, Clock, Circle, ArrowRight, Sparkles } from 'lucide-react';

interface CurriculumRoadmapProps {
  curriculum: CurriculumTopic[];
  onUpdateTopicStatus: (id: string, status: 'Not Started' | 'Learning' | 'Mastered') => void;
  onLinkHabit: (habitTitle: string) => void;
}

export const CurriculumRoadmap: React.FC<CurriculumRoadmapProps> = ({
  curriculum,
  onUpdateTopicStatus,
  onLinkHabit,
}) => {
  const levels: ('Foundations' | 'Intermediate' | 'Advanced')[] = ['Foundations', 'Intermediate', 'Advanced'];

  return (
    <div className="w-full space-y-4 select-none">
      {/* Header Banner */}
      <div className="bg-[#f7f7f5] dark:bg-[#202020] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#37352f] dark:text-stone-100">
                Reading & Training Mastery Curriculum
              </h2>
              <p className="text-xs text-[#37352f]/60 dark:text-stone-400">
                Curriculum milestones linking daily Reading & Gym habits with progressive personal mastery.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#37352f]/60">Mastery Progress:</span>
            <span className="font-bold text-blue-600 dark:text-blue-400 font-mono">
              {curriculum.filter((c) => c.status === 'Mastered').length}/{curriculum.length} Topics
            </span>
          </div>
        </div>
      </div>

      {/* Curriculum Levels Breakdown */}
      {levels.map((lvl) => {
        const topicsInLevel = curriculum.filter((c) => c.level === lvl);
        if (topicsInLevel.length === 0) return null;

        return (
          <div key={lvl} className="space-y-2">
            <div className="flex items-center gap-2 px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#37352f]/70 dark:text-stone-400 font-mono">
                Level: {lvl}
              </span>
              <div className="h-px flex-1 bg-[#ececeb] dark:bg-[#2e2e2e]" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topicsInLevel.map((topic) => {
                return (
                  <div
                    key={topic.id}
                    className="bg-white dark:bg-[#191919] p-4 rounded-lg border border-[#ececeb] dark:border-[#2e2e2e] shadow-2xs hover:border-blue-300 dark:hover:border-stone-600 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Topic Title & Status Badge */}
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <span className="inline-block text-[10px] px-1.5 py-0.2 rounded font-medium border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800 mb-1">
                            {topic.level}
                          </span>
                          <h3 className="font-semibold text-xs text-[#37352f] dark:text-stone-100">
                            {topic.title}
                          </h3>
                        </div>

                        {/* Status Select Toggle */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              const nextStatus = 
                                topic.status === 'Not Started' 
                                  ? 'Learning' 
                                  : topic.status === 'Learning' 
                                  ? 'Mastered' 
                                  : 'Not Started';
                              onUpdateTopicStatus(topic.id, nextStatus);
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium border flex items-center gap-1 transition-colors ${
                              topic.status === 'Mastered'
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                                : topic.status === 'Learning'
                                ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                : 'bg-[#efefed] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-400 border-[#ececeb] dark:border-stone-700'
                            }`}
                          >
                            {topic.status === 'Mastered' ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            ) : topic.status === 'Learning' ? (
                              <Clock className="w-3 h-3 text-amber-500" />
                            ) : (
                              <Circle className="w-3 h-3 text-stone-400" />
                            )}
                            <span>{topic.status}</span>
                          </button>
                        </div>
                      </div>

                      {/* Skills Checklist */}
                      <div className="space-y-1 my-2.5">
                        <span className="text-[10px] uppercase font-mono text-[#37352f]/60 dark:text-stone-400 font-semibold">
                          Core Focus Areas:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                          {topic.skills.map((skill, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-[11px] text-[#37352f]/80 dark:text-stone-300">
                              <span className="w-1 h-1 rounded-full bg-blue-600 shrink-0" />
                              <span className="truncate">{skill}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Key Tools / Milestones */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {topic.keyAlgorithmsOrTools.map((tool, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-1.5 py-0.2 bg-[#efefed] dark:bg-stone-800 text-[#37352f]/70 dark:text-stone-400 rounded-sm font-mono"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Linked Habit Practice */}
                    <div className="mt-3 pt-2.5 border-t border-[#ececeb] dark:border-[#2e2e2e] flex items-center justify-between text-xs">
                      <span className="text-[11px] text-[#37352f]/50">Linked Routine:</span>
                      <button
                        onClick={() => onLinkHabit(topic.recommendedHabit)}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium truncate max-w-[200px]"
                      >
                        <span className="truncate">{topic.recommendedHabit}</span>
                        <ArrowRight className="w-3 h-3 shrink-0" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
