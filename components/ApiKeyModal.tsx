import React, { useState, useEffect } from 'react';
import Button from './Button';
import { saveApiKey, loadApiKey, clearApiKey } from '../services/storageService';
import { testConnection } from '../services/geminiService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      const storedKey = loadApiKey();
      if (storedKey) setApiKey(storedKey);
      setStatus('idle');
      setMessage('');
    }
  }, [isOpen]);

  const handleSave = () => {
    if (!apiKey.trim()) {
      clearApiKey();
      onClose();
      return;
    }
    saveApiKey(apiKey);
    onClose();
  };

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setStatus('error');
      setMessage('API 키를 입력해주세요.');
      return;
    }

    setStatus('testing');
    setMessage('연결 테스트 중...');
    
    const isSuccess = await testConnection(apiKey);
    
    if (isSuccess) {
      setStatus('success');
      setMessage('연결 성공! 키가 유효합니다.');
      saveApiKey(apiKey); // Auto-save on success
    } else {
      setStatus('error');
      setMessage('연결 실패. API 키를 확인해주세요.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all scale-100">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">API 키 설정</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <p className="text-sm text-slate-600 mb-4">
            AI 모둠 이름을 짓기 위해 Google Gemini API 키가 필요합니다.
            입력된 키는 브라우저에 암호화되어 저장됩니다.
          </p>

          <div className="space-y-4">
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-slate-700 mb-1">
                Gemini API Key
              </label>
              <input
                type="password"
                id="apiKey"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIza..."
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
            </div>

            {status !== 'idle' && (
              <div className={`text-sm p-3 rounded-lg flex items-center gap-2 ${
                status === 'success' ? 'bg-green-50 text-green-700' : 
                status === 'error' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
              }`}>
                {status === 'testing' && (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {status === 'success' && (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                   </svg>
                )}
                {status === 'error' && (
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                   </svg>
                )}
                {message}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button 
                variant="outline" 
                onClick={handleTest}
                fullWidth
                disabled={status === 'testing'}
              >
                연결 테스트
              </Button>
              <Button 
                variant="primary" 
                onClick={handleSave}
                fullWidth
              >
                저장 및 닫기
              </Button>
            </div>
            
            <div className="text-center pt-2">
                 <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:text-indigo-800 underline">
                    API 키 발급받기
                 </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;