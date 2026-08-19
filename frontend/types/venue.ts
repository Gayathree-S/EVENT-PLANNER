export interface Venue {
  id: number;
  name: string;
  location?: string;
  address?: string;
  capacity?: number;
  price?: number;
  description?: string;
  latitude?: number;
  longitude?: number;
  image?: string;
}