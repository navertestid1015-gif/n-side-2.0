// ============================================================
// N-Side Pro - 설정 스토어 (Zustand + persist)
// API 키는 localStorage에 저장 (사용자 관리형 키 패턴)
// ============================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Settings {
  // AI API 키
  geminiApiKey: string;
  
  // 네이버 API 키
  naverClientId: string;
  naverClientSecret: string;
  naverAdApiKey: string;
  naverAdSecret: string;
  naverAdCustomerId: string;
  
  // IndexNow 키
  indexNowKey: string;
  
  // PageSpeed API 키
  pageSpeedApiKey: string;
  
  // 사이트 설정
  siteUrl: string;
  siteName: string;
  
  // 생성 기본값
  defaultPlatform: 'naver' | 'tistory' | 'wordpress';
  defaultWordCount: number;
  defaultTone: 'formal' | 'casual' | 'expert';
  defaultHumanize: boolean;
  humanizeLevel: 1 | 2 | 3;
}

interface SettingsStore extends Settings {
  setGeminiApiKey: (key: string) => void;
  setNaverClientId: (id: string) => void;
  setNaverClientSecret: (secret: string) => void;
  setNaverAdApiKey: (key: string) => void;
  setNaverAdSecret: (secret: string) => void;
  setNaverAdCustomerId: (id: string) => void;
  setIndexNowKey: (key: string) => void;
  setPageSpeedApiKey: (key: string) => void;
  setSiteUrl: (url: string) => void;
  setSiteName: (name: string) => void;
  setDefaultPlatform: (platform: 'naver' | 'tistory' | 'wordpress') => void;
  setDefaultWordCount: (count: number) => void;
  setDefaultTone: (tone: 'formal' | 'casual' | 'expert') => void;
  setDefaultHumanize: (humanize: boolean) => void;
  setHumanizeLevel: (level: 1 | 2 | 3) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  resetSettings: () => void;
}

const defaultSettings: Settings = {
  geminiApiKey: '',
  naverClientId: '',
  naverClientSecret: '',
  naverAdApiKey: '',
  naverAdSecret: '',
  naverAdCustomerId: '',
  indexNowKey: '',
  pageSpeedApiKey: '',
  siteUrl: '',
  siteName: 'N-Side Pro',
  defaultPlatform: 'naver',
  defaultWordCount: 2000,
  defaultTone: 'casual',
  defaultHumanize: true,
  humanizeLevel: 2,
};

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),
      setNaverClientId: (id) => set({ naverClientId: id }),
      setNaverClientSecret: (secret) => set({ naverClientSecret: secret }),
      setNaverAdApiKey: (key) => set({ naverAdApiKey: key }),
      setNaverAdSecret: (secret) => set({ naverAdSecret: secret }),
      setNaverAdCustomerId: (id) => set({ naverAdCustomerId: id }),
      setIndexNowKey: (key) => set({ indexNowKey: key }),
      setPageSpeedApiKey: (key) => set({ pageSpeedApiKey: key }),
      setSiteUrl: (url) => set({ siteUrl: url }),
      setSiteName: (name) => set({ siteName: name }),
      setDefaultPlatform: (platform) => set({ defaultPlatform: platform }),
      setDefaultWordCount: (count) => set({ defaultWordCount: count }),
      setDefaultTone: (tone) => set({ defaultTone: tone }),
      setDefaultHumanize: (humanize) => set({ defaultHumanize: humanize }),
      setHumanizeLevel: (level) => set({ humanizeLevel: level }),
      updateSettings: (settings) => set((state) => ({ ...state, ...settings })),
      resetSettings: () => set(defaultSettings),
    }),
    {
      name: 'n-side-pro-settings',
      // API 키는 암호화 없이 저장 (로컬 사용 목적)
      // 실제 서비스라면 암호화 필요
    }
  )
);
