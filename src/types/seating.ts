
export type VenueType =
  | "custom"
  | "stadium"
  | "indoor_arena"
  | "convention_hall"
  | "auditorium"
  | "outdoor_festival";

export type StagePosition = "top" | "bottom" | "left" | "right";

export type ZoneShape =
  | "rect"
  | "rounded"
  | "balcony"
  | "arc"
  | "trapezoid"
  | "polygon";

export type SeatingPreset =
  | "stadium"
  | "indoor_arena"
  | "convention_hall"
  | "auditorium"
  | "outdoor_festival"
  | "custom";

export interface SeatingZone {
  id: string;
  name: string;
  ticketName?: string;
  type: "seated" | "standing";
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  capacity?: number;
  rows?: number;
  cols?: number;
  rowPrefix?: string;
  shape?: ZoneShape;
  isBalcony?: boolean;
  points?: Array<{ x: number; y: number }>;
  ticketTypeId?: number | string;
  price?: number;
}

export interface VenueMeta {
  id?: string;
  name?: string;
  city?: string;
  address?: string;
  type?: VenueType;
}

export interface SeatingLayout {
  venueId?: string;
  venueName?: string;
  venueType?: VenueType;
  stagePosition?: StagePosition;
  stageLabel?: string;
  hasCatwalk?: boolean;
  zones: SeatingZone[];
}

export interface BookedSeatRecord {
  section: string | null;
  seat: string;
  ticket_type_id?: number | string | null;
}

export interface SelectedSeatItem {
  zoneId: string;
  section: string;
  seat: string;
}

export interface VenuePresetDefinition {
  id: string;
  name: string;
  type: VenueType;
  stagePosition?: StagePosition;
  hasCatwalk?: boolean;
  zones: SeatingZone[];
}
