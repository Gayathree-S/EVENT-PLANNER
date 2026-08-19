export interface Event {
  id: number;
  title: string;
  description?: string;
  date?: string;
  location?: string;
  category?: string;
  budget?: number;
  created_at?: string;
  updated_at?: string;
}