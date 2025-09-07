export interface Person {
  id: number;
  name: string;
  birth_date: string;
  parents: number[];
  children: number[];
  current_partner?: number;
  past_partners: number[];
  address: string;
  email: string;
  coordinates?: {
    lat: number;
    lng: number;
  } | null;
}
