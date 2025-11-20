import { useState } from 'react';

// Mock hooks - no database, just local state
export const useChapterProgress = (courseId?: string) => {
  const [progress] = useState({});
  
  return {
    progress,
    updateChapterProgress: async () => {},
    getChapterProgress: () => 0,
    isChapterCompleted: () => false
  };
};

export const useQuizResults = (courseId?: string) => {
  const [quizResults] = useState({});
  
  return {
    quizResults,
    saveQuizResult: async () => {},
    getBestScore: () => 0
  };
};

export const useStudySession = (courseId?: string, chapterId?: number) => {
  return { sessionActive: false };
};
