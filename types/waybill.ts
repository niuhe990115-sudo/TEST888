export interface Waybill {
  id?: string;
  external_code?: string | null;
  sender_name: string;
  sender_phone: string;
  sender_address: string;
  receiver_name: string;
  receiver_phone: string;
  receiver_address: string;
  weight: number;
  quantity: number;
  temperature_zone: '常温' | '冷藏' | '冷冻';
  remark?: string | null;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

export interface TemplateMapping {
  [key: string]: string;
}

export interface ProcessResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    error: string;
  }>;
}

export interface TemplateConfig {
  id?: string;
  template_hash: string;
  column_mapping: TemplateMapping;
  template_name?: string;
  created_at?: string;
  updated_at?: string;
}
