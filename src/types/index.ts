export type ScreenRoute =
  | 'dashboard'
  | 'gemini_chat'
  | 'service_reminder'
  | 'manual_viewer'
  | 'online_tv'
  | 'calculator'
  | 'radio_scanner'
  | 'camera_scanner'
  | 'paint_guide'
  | 'paint_mixing'
  | 'pinout_library'
  | 'cloud_sql'
  | 'movie_online'
  | 'product_price'
  | 'product_prices';

export type AudioOutputMode = 'SPEAKER' | 'BLUETOOTH_WIRELESS' | 'speaker' | 'bluetooth';

export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  frequencyNum: number;
  category: string;
  streamUrl: string;
  logoUrl?: string;
  isFavorite?: boolean;
  bitrate?: string;
  location?: string;
  province?: string;
  signalStrength?: number;
}

export interface TvChannel {
  id: string;
  name: string;
  channelNumber: string;
  category: string;
  streamUrl: string;
  backupStreamUrl?: string;
  logoUrl?: string;
  resolution?: string;
  quality?: string;
  description?: string;
  isWorking?: boolean;
}

export interface ProductPrice {
  id: number;
  category: string;
  name: string;
  costPrice: number;
  retailPrice: number;
  installedPrice: number;
  unitNote?: string;
  note?: string;
  lastUpdated?: string;
}

export interface DtcCode {
  code: string;
  description: string;
  severity: 'Normal' | 'High' | 'Critical';
  category?: string;
  component?: string;
  commonCauses?: string[];
  solution?: string;
}

export interface ManualStep {
  stepNumber: number;
  title: string;
  description?: string;
  instruction?: string;
  warning?: string;
  caution?: string;
  cautionText?: string;
  torqueSpec?: string;
  imageUrl?: string;
  toolsNeeded?: string[];
}

export interface Manual {
  id: string;
  title: string;
  category: string;
  estimatedMinutes?: number;
  estimatedTimeMinutes?: number;
  difficulty: 'ง่าย' | 'ปานกลาง' | 'ยาก' | 'ชำนาญการ';
  toolsRequired?: string[];
  toolsNeeded?: string[];
  steps: ManualStep[];
  overview?: string;
  description?: string;
  bikeModel?: string;
  imageUrl?: string;
}

export interface TechnicalDiagramItem {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl?: string;
  imagePath?: string;
  badge?: string;
  source?: string;
  technicalNotes?: string;
  downloadName?: string;
  tags?: string[];
  details?: {
    pinNumber: number;
    wireColor: string;
    functionTh: string;
  }[];
}

export interface OilChangeReminder {
  bikeModel: string;
  lastOilChangeMileage: number;
  currentMileage: number;
  intervalKm: number;
  lastChangeDate: string;
  oilBrand?: string;
  oilBrandGrade?: string;
  notes?: string;
  nextDueDate?: string;
}

export interface AppActionCommand {
  type: string;
  destination?: ScreenRoute;
  targetRoute?: ScreenRoute;
  label?: string;
  payload?: any;
  actionType?: string;
  play?: boolean;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'gemini';
  timestamp: string | number;
  actions?: AppActionCommand[];
  actionCommand?: AppActionCommand;
}
