export type MonitorStatus = 'healthy' | 'healed' | 'broken' | 'scraping';

export type EventType = 'value_change' | 'structural_break' | 'healed' | 'initial_run';

export interface Monitor {
  id: string;
  user_id?: string;
  name: string;
  url: string;
  fields: string[];
  collector_id: string;
  schedule_hours: number;
  status: MonitorStatus;
  created_at: string;
  last_run?: string;
  target_type?: 'ecommerce' | 'saas_pricing' | 'real_estate' | 'custom';
}

export interface Snapshot {
  id: string;
  monitor_id: string;
  raw_json: Record<string, any>;
  captured_at: string;
  execution_time_ms?: number;
}

export interface DiffDetail {
  field: string;
  status: 'unchanged' | 'modified' | 'missing' | 'healed';
  previousValue?: any;
  currentValue?: any;
  message?: string;
  oldSelector?: string;
  newSelector?: string;
}

export interface EventDiffJson {
  classifiedType: EventType;
  brokenFields?: string[];
  healedFields?: string[];
  modifiedFields?: string[];
  fieldDiffs?: Record<string, DiffDetail>;
  previousSnapshot?: Record<string, any>;
  currentSnapshot?: Record<string, any>;
  metadata?: {
    collectorId?: string;
    targetUrl?: string;
    healDurationMs?: number;
    repairedSelectors?: Record<string, { from: string; to: string }>;
  };
}

export interface MonitorEvent {
  id: string;
  monitor_id: string;
  type: EventType;
  summary_text: string;
  diff_json: EventDiffJson;
  created_at: string;
}

export interface SystemStats {
  totalMonitors: number;
  healthyCount: number;
  healedCount: number;
  brokenCount: number;
  totalSnapshots: number;
  totalEvents: number;
  healingSuccessRate: number; // percentage, e.g. 98.4
  avgRepairTimeSeconds: number; // e.g. 1.8
}
