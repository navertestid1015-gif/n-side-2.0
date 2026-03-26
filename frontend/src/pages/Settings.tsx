import React, { useState } from 'react';
import { Settings as SettingsIcon, Eye, EyeOff, Save, CheckCircle, ExternalLink } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';

export default function Settings() {
  const settings = useSettingsStore();
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const toggleShow = (key: string) => setShowKeys(prev => ({ ...prev, [key]: !prev[key] }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const apiSections = [
    {
      title: '🤖 Google Gemini AI',
      description: 'AI 글 생성에 사용됩니다.',
      link: 'https://aistudio.google.com/app/apikey',
      linkText: 'API 키 발급 →',
      fields: [
        {
          label: 'Gemini API Key',
          key: 'geminiApiKey' as const,
          value: settings.geminiApiKey,
          onChange: settings.setGeminiApiKey,
          placeholder: 'AIza...',
          required: true,
        },
      ],
    },
    {
      title: '🔍 네이버 검색 API',
      description: '블로그/뉴스 검색 기능에 사용됩니다.',
      link: 'https://developers.naver.com/apps/#/register',
      linkText: 'API 신청 →',
      fields: [
        {
          label: 'Client ID',
          key: 'naverClientId' as const,
          value: settings.naverClientId,
          onChange: settings.setNaverClientId,
          placeholder: 'Client ID',
          required: false,
        },
        {
          label: 'Client Secret',
          key: 'naverClientSecret' as const,
          value: settings.naverClientSecret,
          onChange: settings.setNaverClientSecret,
          placeholder: 'Client Secret',
          required: false,
        },
      ],
    },
    {
      title: '📊 네이버 검색광고 API',
      description: '키워드 검색량 분석에 사용됩니다. (HMAC-SHA256 인증)',
      link: 'https://searchad.naver.com/',
      linkText: '검색광고 API 신청 →',
      fields: [
        {
          label: 'API Key',
          key: 'naverAdApiKey' as const,
          value: settings.naverAdApiKey,
          onChange: settings.setNaverAdApiKey,
          placeholder: 'API Key',
          required: false,
        },
        {
          label: 'Secret Key',
          key: 'naverAdSecret' as const,
          value: settings.naverAdSecret,
          onChange: settings.setNaverAdSecret,
          placeholder: 'Secret Key',
          required: false,
        },
        {
          label: 'Customer ID',
          key: 'naverAdCustomerId' as const,
          value: settings.naverAdCustomerId,
          onChange: settings.setNaverAdCustomerId,
          placeholder: 'Customer ID (숫자)',
          required: false,
        },
      ],
    },
    {
      title: '⚡ IndexNow',
      description: '글 발행 시 검색엔진에 즉시 색인을 요청합니다.',
      link: 'https://www.indexnow.org/documentation',
      linkText: 'IndexNow 키 생성 →',
      fields: [
        {
          label: 'IndexNow Key (32자리 이상 랜덤 문자열)',
          key: 'indexNowKey' as const,
          value: settings.indexNowKey,
          onChange: settings.setIndexNowKey,
          placeholder: 'abc123...(랜덤 32자 이상)',
          required: false,
        },
      ],
    },
    {
      title: '🌐 사이트 정보',
      description: '발행할 사이트 정보를 입력하세요.',
      link: '',
      linkText: '',
      fields: [
        {
          label: '사이트 URL',
          key: 'siteUrl' as const,
          value: settings.siteUrl,
          onChange: settings.setSiteUrl,
          placeholder: 'https://example.com',
          required: false,
        },
        {
          label: '사이트 이름',
          key: 'siteName' as const,
          value: settings.siteName,
          onChange: settings.setSiteName,
          placeholder: '내 블로그',
          required: false,
        },
      ],
    },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <SettingsIcon className="text-indigo-400" size={24} />
          설정
        </h1>
        <p className="text-slate-400 mt-1">API 키 및 기본값 설정 (브라우저 localStorage에 저장)</p>
      </div>

      <div className="space-y-6">
        {apiSections.map(({ title, description, link, linkText, fields }) => (
          <div key={title} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-white font-semibold">{title}</h3>
                <p className="text-slate-500 text-sm mt-0.5">{description}</p>
              </div>
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 text-xs whitespace-nowrap ml-4"
                >
                  <ExternalLink size={12} />
                  {linkText}
                </a>
              )}
            </div>

            <div className="space-y-3">
              {fields.map(({ label, key, value, onChange, placeholder, required }) => (
                <div key={key}>
                  <label className="block text-slate-400 text-xs mb-1.5">
                    {label} {required && <span className="text-red-400">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showKeys[key] ? 'text' : 'password'}
                      value={value}
                      onChange={e => onChange(e.target.value as any)}
                      placeholder={placeholder}
                      className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 pr-10 text-sm focus:outline-none focus:border-indigo-500 placeholder:text-slate-700"
                    />
                    <button
                      onClick={() => toggleShow(key)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showKeys[key] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* 기본값 설정 */}
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">⚙️ 생성 기본값</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">기본 플랫폼</label>
              <select
                value={settings.defaultPlatform}
                onChange={e => settings.setDefaultPlatform(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="naver">네이버 블로그</option>
                <option value="tistory">티스토리</option>
                <option value="wordpress">워드프레스</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">기본 문체</label>
              <select
                value={settings.defaultTone}
                onChange={e => settings.setDefaultTone(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value="casual">친근체</option>
                <option value="formal">공식체</option>
                <option value="expert">전문체</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">기본 글자 수</label>
              <input
                type="number"
                value={settings.defaultWordCount}
                onChange={e => settings.setDefaultWordCount(parseInt(e.target.value))}
                min={1000}
                max={5000}
                step={500}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-xs mb-1.5">인간화 강도</label>
              <select
                value={settings.humanizeLevel}
                onChange={e => settings.setHumanizeLevel(parseInt(e.target.value) as any)}
                className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
              >
                <option value={1}>1단계 (약)</option>
                <option value={2}>2단계 (보통)</option>
                <option value={3}>3단계 (강)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 저장 버튼 */}
        <button
          onClick={handleSave}
          className="w-full py-3 gradient-purple text-white rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
        >
          {saved ? (
            <>
              <CheckCircle size={18} />
              저장 완료!
            </>
          ) : (
            <>
              <Save size={18} />
              설정 저장
            </>
          )}
        </button>

        <p className="text-slate-600 text-xs text-center">
          ⚠️ API 키는 이 기기의 브라우저에만 저장됩니다. 공용 컴퓨터에서는 주의하세요.
        </p>
      </div>
    </div>
  );
}
