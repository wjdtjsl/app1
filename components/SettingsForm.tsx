import React from 'react';
import { ThemeType, THEME_LABELS } from '../types';

interface SettingsFormProps {
  studentCount: number;
  groupCount: number;
  theme: ThemeType;
  onStudentCountChange: (val: number) => void;
  onGroupCountChange: (val: number) => void;
  onThemeChange: (val: ThemeType) => void;
  disabled: boolean;
}

const SettingsForm: React.FC<SettingsFormProps> = ({
  studentCount,
  groupCount,
  theme,
  onStudentCountChange,
  onGroupCountChange,
  onThemeChange,
  disabled
}) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="studentCount" className="block text-sm font-medium text-slate-700 mb-2">
            전체 학생 수
          </label>
          <input
            type="number"
            id="studentCount"
            min="2"
            max="100"
            value={studentCount}
            onChange={(e) => onStudentCountChange(Math.max(1, parseInt(e.target.value) || 0))}
            disabled={disabled}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          />
        </div>
        <div>
          <label htmlFor="groupCount" className="block text-sm font-medium text-slate-700 mb-2">
            만들 모둠 수
          </label>
          <input
            type="number"
            id="groupCount"
            min="2"
            max={studentCount}
            value={groupCount}
            onChange={(e) => onGroupCountChange(Math.max(1, parseInt(e.target.value) || 0))}
            disabled={disabled}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          />
        </div>
      </div>

      <div>
        <label htmlFor="theme" className="block text-sm font-medium text-slate-700 mb-2">
          모둠 이름 테마 (AI 작명)
        </label>
        <div className="relative">
          <select
            id="theme"
            value={theme}
            onChange={(e) => onThemeChange(e.target.value as ThemeType)}
            disabled={disabled}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none bg-white cursor-pointer"
          >
            {Object.entries(THEME_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          * '기본' 외의 테마를 선택하면 Gemini AI가 창의적인 모둠 이름을 지어줍니다.
        </p>
      </div>
    </div>
  );
};

export default SettingsForm;