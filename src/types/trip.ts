export type BudgetMode = 'total' | 'per_person';

export type TransportModeFilter = 'any' | 'train' | 'bus' | 'flight';

export type TripVibe =
  | 'all'
  | 'budget_backpacker'
  | 'chill_nature'
  | 'adventure'
  | 'culture_food';

export type SortOption = 'best_fit' | 'cheapest' | 'shortest_travel' | 'underrated';

export type MonthIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 'any';

export type TransportCategory = 'train' | 'bus' | 'flight';

export type StayTierId = 'hostel' | 'standard' | 'villa';

export type BudgetStatus = 'comfortable' | 'tight' | 'over';

export interface OriginCity {
  id: string;
  name: string;
  state: string;
  region: 'North' | 'South' | 'West' | 'East' | 'Central' | 'Northeast';
  tier: 'Metro' | 'Hub' | 'Regional';
  lat: number;
  lng: number;
  airportCode?: string;
  majorRailJunction: boolean;
}

export interface StayTierRate {
  id: StayTierId;
  label: string;
  unitLabel: string;
  maxGuestsPerUnit: number;
  baseNightlyRateInr: number;
  description: string;
}

export interface DestinationSpot {
  id: string;
  name: string;
  state: string;
  region: 'North' | 'South' | 'West' | 'East' | 'Central' | 'Northeast';
  archetype:
    | 'Coastal Town'
    | 'Hill Station'
    | 'Heritage & Ruins'
    | 'Lakes & Palaces'
    | 'Mountain Valley'
    | 'River & Spiritual'
    | 'Highland Gem'
    | 'Canyon & Fort';
  isUnderratedGem: boolean;
  lat: number;
  lng: number;
  vibes: Exclude<TripVibe, 'all'>[];
  bestMonths: number[]; // 0-11 (Jan=0, Dec=11)
  peakMonths: number[];
  monsoonMonths: number[];
  nearestRailhead: string;
  railTransferKm: number;
  nearestAirportCode: string;
  nearestAirportName: string;
  airportTransferKm: number;
  directBusHub: boolean;
  dailyFoodAndLocalPerPersonInr: number;
  stayTiers: Record<StayTierId, StayTierRate>;
  whyForFriends: string;
  editorialNote: string;
  highlights: string[];
  imageUrl?: string;
  imageAlt?: string;
  elevationLabel: string;
  topographicSeed: number;
}

export interface TripPlannerInputs {
  originId: string;
  people: number;
  budgetAmountInr: number;
  budgetMode: BudgetMode;
  days: number;
  nights: number;
  transportFilter: TransportModeFilter;
  vibeFilter: TripVibe;
  travelMonth: MonthIndex;
}

export interface TransportOptionEstimate {
  id: string;
  category: TransportCategory;
  classLabel: string;
  providerNote: string;
  roundTripPerPersonInr: number;
  roundTripGroupInr: number;
  oneWayHours: number;
  transferNote?: string;
  available: boolean;
  unavailableReason?: string;
  fitsRemainingBudget: boolean;
  isRecommendedForFilter: boolean;
}

export interface StayCalculation {
  tierId: StayTierId;
  tierLabel: string;
  unitLabel: string;
  unitsNeeded: number;
  guestsPerUnitLabel: string;
  nightlyRatePerUnitInr: number;
  totalNightsCostInr: number;
  perPersonStayInr: number;
  seasonNote: string;
}

export interface TripEvaluation {
  destination: DestinationSpot;
  origin: OriginCity;
  straightLineKm: number;
  surfaceDistanceKm: number;
  transportOptions: TransportOptionEstimate[];
  selectedTransport: TransportOptionEstimate;
  stayOptions: Record<StayTierId, StayCalculation>;
  selectedStay: StayCalculation;
  dailyExpensesTotalInr: number;
  dailyExpensesPerPersonInr: number;
  totalTripCostInr: number;
  costPerPersonInr: number;
  totalGroupBudgetInr: number;
  budgetDeltaInr: number; // positive = remaining, negative = overrun
  budgetStatus: BudgetStatus;
  seasonFit: 'Peak Season' | 'Ideal Window' | 'Off-Peak / Monsoon' | 'Year-Round';
  fitScore: number;
  breakdownPercents: {
    transport: number;
    stay: number;
    daily: number;
  };
}
