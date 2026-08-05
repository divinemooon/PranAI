export type NavTab = 
  | 'architecture' 
  | 'jni' 
  | 'downloads' 
  | 'inference' 
  | 'compose' 
  | 'memory-thermal'
  | 'playground'
  | 'apk-guide';

export interface TechStackItem {
  category: string;
  library: string;
  purpose: string;
  rationale: string;
}

export interface CodeSnippet {
  id: string;
  title: string;
  filename: string;
  language: 'cpp' | 'kotlin' | 'cmake' | 'json';
  description: string;
  code: string;
}

export interface GgufModelSpec {
  id: string;
  name: string;
  repo: string;
  parameterCount: number; // in Billions (e.g., 3.2)
  quantType: 'Q2_K' | 'Q4_K_M' | 'Q5_K_M' | 'Q8_0' | 'FP16';
  sizeGb: number;
  recommendedRamGb: number;
  contextWindow: number;
  defaultTemp: number;
}

export interface ThermalState {
  level: 'NONE' | 'LIGHT' | 'MODERATE' | 'SEVERE' | 'CRITICAL';
  cpuFreqPercent: number;
  maxThreadsRecommended: number;
  description: string;
}
