import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Group, ThemeType } from './types';
import { generateGroupNames } from './services/geminiService';
import { distributeStudents } from './services/groupingService';
import { loadApiKey } from './services/storageService';
import SettingsForm from './components/SettingsForm';
import GroupCard from './components/GroupCard';
import Button from './components/Button';
import ApiKeyModal from './components/ApiKeyModal';

// SVG Icons
const ShuffleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 00-3.7-3.7 48.678 48.678 0 00-7.324 0 4.006 4.006 0 00-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3l-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 003.7 3.7 48.656 48.656 0 007.324 0 4.006 4.006 0 003.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3l-3 3" />
  </svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const KeyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
  </svg>
);

const App: React.FC = () => {
  const [studentCount, setStudentCount] = useState<number>(20);
  const [groupCount, setGroupCount] = useState<number>(5);
  const [theme, setTheme] = useState<ThemeType>(ThemeType.DEFAULT);
  const [groups, setGroups] = useState<Group[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isKeyModalOpen, setIsKeyModalOpen] = useState<boolean>(false);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  
  // Use a ref to scroll to results after generation
  const resultsRef = useRef<HTMLDivElement>(null);

  // Check for API key on mount and when modal closes
  const checkApiKey = useCallback(() => {
    const key = loadApiKey();
    setHasApiKey(!!key);
  }, []);

  useEffect(() => {
    checkApiKey();
  }, [checkApiKey]);

  const handleGenerate = useCallback(async () => {
    // Validation
    setError(null);
    if (studentCount < 2) {
      setError("학생 수는 최소 2명이어야 합니다.");
      return;
    }
    if (groupCount < 2) {
      setError("모둠 수는 최소 2개이어야 합니다.");
      return;
    }
    if (groupCount > studentCount) {
      setError("모둠 수가 학생 수보다 많을 수 없습니다.");
      return;
    }

    // If a theme is selected but no key is present, open the modal
    if (theme !== ThemeType.DEFAULT && !hasApiKey) {
      setIsKeyModalOpen(true);
      return;
    }

    setIsLoading(true);

    try {
      // 1. Get Key
      const apiKey = loadApiKey();

      // 2. Generate Names (possibly via AI)
      const names = await generateGroupNames(groupCount, theme, apiKey);
      
      // 3. Distribute Students
      const newGroups = distributeStudents(studentCount, groupCount, names);
      
      setGroups(newGroups);
      
      // Scroll to results after a short delay for rendering
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);

    } catch (err) {
      setError("모둠 생성 중 오류가 발생했습니다. 다시 시도해주세요.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [studentCount, groupCount, theme, hasApiKey]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <ApiKeyModal 
        isOpen={isKeyModalOpen} 
        onClose={() => {
          setIsKeyModalOpen(false);
          checkApiKey();
        }} 
      />

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <SparklesIcon />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">모둠 짜기 도우미</h1>
          </div>
          <button 
            onClick={() => setIsKeyModalOpen(true)}
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors"
            title="API 키 설정"
          >
            <KeyIcon />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro */}
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            쉽고 빠른 모둠 편성
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            인원과 모둠 수를 입력하면 번호로 모둠을 짜드립니다.<br className="hidden sm:block"/>
            AI 테마를 선택하면 재미있는 모둠 이름도 지어드려요!
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 max-w-2xl mx-auto">
          <SettingsForm
            studentCount={studentCount}
            groupCount={groupCount}
            theme={theme}
            onStudentCountChange={setStudentCount}
            onGroupCountChange={setGroupCount}
            onThemeChange={setTheme}
            disabled={isLoading}
          />

          {!hasApiKey && theme !== ThemeType.DEFAULT && (
            <div className="mt-4 p-3 bg-amber-50 text-amber-800 rounded-lg text-sm flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              AI 테마를 사용하려면 우측 상단 열쇠 아이콘을 눌러 API 키를 설정해주세요.
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          <div className="mt-8">
            <Button 
              onClick={handleGenerate} 
              disabled={isLoading}
              fullWidth
              variant={isLoading ? 'secondary' : 'primary'}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {theme !== ThemeType.DEFAULT ? 'AI가 이름을 짓고 모둠을 짜는 중...' : '모둠 편성 중...'}
                </>
              ) : (
                <>
                  <ShuffleIcon />
                  모둠 편성하기
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Results Section */}
        <div ref={resultsRef}>
          {groups.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-t border-slate-200 pt-10">
                <h3 className="text-2xl font-bold text-slate-800">
                  편성 결과 <span className="text-indigo-600 text-lg font-normal ml-2">총 {groups.length}개 모둠</span>
                </h3>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map((group, index) => (
                  <GroupCard 
                    key={`${group.id}-${index}`} // Composite key to force re-render animation on shuffle
                    group={group} 
                    delay={index * 50} 
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out forwards;
        }
        .animate-fade-in {
          animation: fadeIn 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;