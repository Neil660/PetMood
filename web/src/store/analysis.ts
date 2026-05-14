import { create } from 'zustand';

interface AnalysisRecord {
  id: string;
  photoUrl: string;
  emotion: string;
  emotionLabel: string;
  emotionIcon: string;
  emotionColor: string;
  confidence: number;
  score: number;
  details: any;
  advice: any;
  summary: string;
  quality: string;
  createdAt: string;
  pet?: {
    id: string;
    name: string;
    type: string;
    avatar?: string;
  };
  note?: string;
}

interface AnalysisState {
  records: AnalysisRecord[];
  currentRecord: AnalysisRecord | null;
  isAnalyzing: boolean;
  setRecords: (records: AnalysisRecord[]) => void;
  setCurrentRecord: (record: AnalysisRecord | null) => void;
  addRecord: (record: AnalysisRecord) => void;
  setAnalyzing: (analyzing: boolean) => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  records: [],
  currentRecord: null,
  isAnalyzing: false,

  setRecords: (records) => set({ records }),

  setCurrentRecord: (record) => set({ currentRecord: record }),

  addRecord: (record) => set((state) => ({
    records: [record, ...state.records],
    currentRecord: record,
  })),

  setAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
}));
