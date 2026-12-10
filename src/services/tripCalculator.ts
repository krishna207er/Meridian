import {
  BudgetStatus,
  DestinationSpot,
  MonthIndex,
  OriginCity,
  SortOption,
  StayCalculation,
  StayTierId,
  TransportModeFilter,
  TransportOptionEstimate,
  TripEvaluation,
  TripPlannerInputs,
  TripVibe,
} from '../types/trip';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatInr(amount: number): string {
  const rounded = Math.round(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rounded);
}

export function formatDurationHours(hours: number): string {
  if (hours < 1) {
    return `${Math.round(hours * 60)}m`;
  }
  const wholeHours = Math.floor(hours);
  const mins = Math.round((hours - wholeHours) * 60);
  if (mins === 0 || mins === 60) {
    return `${mins === 60 ? wholeHours + 1 : wholeHours}h`;
  }
  return `${wholeHours}h ${mins}m`;
}

export function calculateHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function getSeasonMultiplier(
  destination: DestinationSpot,
  month: MonthIndex
): { multiplier: number; label: TripEvaluation['seasonFit']; note: string } {
  if (month === 'any') {
    return {
      multiplier: 1,
      label: 'Year-Round',
      note: 'Average shoulder-season rates',
    };
  }

  if (destination.peakMonths.includes(month)) {
    return {
      multiplier: 1.24,
      label: 'Peak Season',
      note: `Peak ${SHORT_MONTH_NAMES[month]} demand (+24% stay rate)`,
    };
  }

  if (destination.monsoonMonths.includes(month)) {
    return {
      multiplier: 0.84,
      label: 'Off-Peak / Monsoon',
      note: `Monsoon / off-peak window (-16% stay rate)`,
    };
  }

  if (destination.bestMonths.includes(month)) {
    return {
      multiplier: 1.04,
      label: 'Ideal Window',
      note: `Pleasant ${SHORT_MONTH_NAMES[month]} travel weather`,
    };
  }

  return {
    multiplier: 0.92,
    label: 'Off-Peak / Monsoon',
    note: `Quiet off-season (${SHORT_MONTH_NAMES[month]})`,
  };
}

function buildStayCalculations(
  destination: DestinationSpot,
  people: number,
  nights: number,
  seasonMultiplier: number,
  seasonNote: string
): Record<StayTierId, StayCalculation> {
  const tiers: StayTierId[] = ['hostel', 'standard', 'villa'];
  const result = {} as Record<StayTierId, StayCalculation>;

  for (const tierId of tiers) {
    const tier = destination.stayTiers[tierId];
    const unitsNeeded = Math.max(1, Math.ceil(people / tier.maxGuestsPerUnit));
    const nightlyRatePerUnitInr = Math.round((tier.baseNightlyRateInr * seasonMultiplier) / 10) * 10;
    const totalNightsCostInr = unitsNeeded * nightlyRatePerUnitInr * nights;
    const perPersonStayInr = Math.round(totalNightsCostInr / people);

    const guestsPerUnitLabel =
      tier.maxGuestsPerUnit === 1
        ? `1 guest per ${tier.unitLabel}`
        : `Up to ${tier.maxGuestsPerUnit} guests per ${tier.unitLabel}`;

    result[tierId] = {
      tierId,
      tierLabel: tier.label,
      unitLabel: tier.unitLabel,
      unitsNeeded,
      guestsPerUnitLabel,
      nightlyRatePerUnitInr,
      totalNightsCostInr,
      perPersonStayInr,
      seasonNote,
    };
  }

  return result;
}

function buildTransportOptions(
  origin: OriginCity,
  destination: DestinationSpot,
  straightLineKm: number,
  surfaceDistanceKm: number,
  people: number,
  seasonMultiplier: number,
  transportFilter: TransportModeFilter
): TransportOptionEstimate[] {
  const railTransferOneWayPerPerson =
    destination.railTransferKm <= 15
      ? 60
      : Math.round((destination.railTransferKm * 22) / Math.min(people, 6));
  const railTransferRT = railTransferOneWayPerPerson * 2;
  const railHours = Math.max(
    1.5,
    surfaceDistanceKm / 55 + destination.railTransferKm / 36
  );

  const trainTransferNote =
    destination.railTransferKm > 20
      ? `Includes ~${destination.railTransferKm} km road transfer from ${destination.nearestRailhead}`
      : `Arrives near ${destination.nearestRailhead}`;

  const slOneWay = Math.round(210 + surfaceDistanceKm * 0.62);
  const ac3OneWay = Math.round(520 + surfaceDistanceKm * 1.45);
  const ac2OneWay = Math.round(780 + surfaceDistanceKm * 2.08);

  const slRT = Math.round((slOneWay * 2 + railTransferRT) / 10) * 10;
  const ac3RT = Math.round((ac3OneWay * 2 + railTransferRT) / 10) * 10;
  const ac2RT = Math.round((ac2OneWay * 2 + railTransferRT) / 10) * 10;

  const busAvailable = surfaceDistanceKm <= 1350;
  const busTransferFactor = destination.directBusHub ? 0 : 180;
  const busHours = Math.max(1.5, surfaceDistanceKm / 46 + (destination.directBusHub ? 0 : 1.2));

  const semiSleeperOneWay = Math.round(240 + surfaceDistanceKm * 1.24);
  const acSleeperOneWay = Math.round(440 + surfaceDistanceKm * 1.92);

  const semiSleeperRT = Math.round((semiSleeperOneWay * 2 + busTransferFactor) / 10) * 10;
  const acSleeperRT = Math.round((acSleeperOneWay * 2 + busTransferFactor) / 10) * 10;

  const flightPractical = Boolean(origin.airportCode) && straightLineKm >= 360;
  const airportTransferRT =
    destination.airportTransferKm <= 25
      ? 350
      : Math.round(((destination.airportTransferKm * 24) / Math.min(people, 4)) * 2);

  const flightBaseOneWay =
    2650 + Math.min(straightLineKm, 2200) * 2.15 * (seasonMultiplier > 1.1 ? 1.16 : 1);
  const flightRT = Math.round((flightBaseOneWay * 2 + airportTransferRT) / 50) * 50;
  const flightHours = 2.1 + straightLineKm / 700 + destination.airportTransferKm / 40;

  const options: TransportOptionEstimate[] = [
    {
      id: 'train_sl',
      category: 'train',
      classLabel: 'Train · Sleeper (SL)',
      providerNote: `Indian Railways SL`,
      roundTripPerPersonInr: slRT,
      roundTripGroupInr: slRT * people,
      oneWayHours: railHours,
      transferNote: trainTransferNote,
      available: true,
      fitsRemainingBudget: true,
      isRecommendedForFilter: transportFilter === 'train',
    },
    {
      id: 'train_3ac',
      category: 'train',
      classLabel: 'Train · 3A / 3E AC',
      providerNote: `Indian Railways 3AC`,
      roundTripPerPersonInr: ac3RT,
      roundTripGroupInr: ac3RT * people,
      oneWayHours: railHours,
      transferNote: trainTransferNote,
      available: true,
      fitsRemainingBudget: true,
      isRecommendedForFilter: transportFilter === 'train' || transportFilter === 'any',
    },
    {
      id: 'train_2ac',
      category: 'train',
      classLabel: 'Train · 2A AC',
      providerNote: `Indian Railways 2AC`,
      roundTripPerPersonInr: ac2RT,
      roundTripGroupInr: ac2RT * people,
      oneWayHours: railHours,
      transferNote: trainTransferNote,
      available: true,
      fitsRemainingBudget: true,
      isRecommendedForFilter: false,
    },
    {
      id: 'bus_semi',
      category: 'bus',
      classLabel: 'Bus · Semi-Sleeper',
      providerNote: destination.directBusHub ? 'Direct intercity coach' : 'Coach + local shuttle',
      roundTripPerPersonInr: semiSleeperRT,
      roundTripGroupInr: semiSleeperRT * people,
      oneWayHours: busHours,
      transferNote: destination.directBusHub
        ? 'Direct overnight or highway coach'
        : `Connect via regional hub (${destination.nearestRailhead})`,
      available: busAvailable,
      unavailableReason: busAvailable
        ? undefined
        : 'Over 1,350 km — rail or flight recommended',
      fitsRemainingBudget: true,
      isRecommendedForFilter: transportFilter === 'bus',
    },
    {
      id: 'bus_ac',
      category: 'bus',
      classLabel: 'Bus · AC Volvo / Sleeper',
      providerNote: destination.directBusHub ? 'AC Sleeper / Multi-axle' : 'AC Coach + transfer',
      roundTripPerPersonInr: acSleeperRT,
      roundTripGroupInr: acSleeperRT * people,
      oneWayHours: busHours,
      transferNote: destination.directBusHub
        ? 'Overnight AC sleeper / Volvo route'
        : `Includes local hub connection`,
      available: busAvailable,
      unavailableReason: busAvailable
        ? undefined
        : 'Over 1,350 km — rail or flight recommended',
      fitsRemainingBudget: true,
      isRecommendedForFilter: transportFilter === 'bus',
    },
    {
      id: 'flight_econ',
      category: 'flight',
      classLabel: 'Flight · Economy',
      providerNote: origin.airportCode
        ? `${origin.airportCode} → ${destination.nearestAirportCode}`
        : 'Nearest hub airport',
      roundTripPerPersonInr: flightRT,
      roundTripGroupInr: flightRT * people,
      oneWayHours: flightHours,
      transferNote:
        destination.airportTransferKm > 30
          ? `Includes ~${destination.airportTransferKm} km cab from ${destination.nearestAirportName}`
          : `Lands at ${destination.nearestAirportName}`,
      available: flightPractical,
      unavailableReason: !origin.airportCode
        ? 'Origin has no commercial airport'
        : 'Under 360 km — surface transit is faster door-to-door',
      fitsRemainingBudget: true,
      isRecommendedForFilter: transportFilter === 'flight',
    },
  ];

  return options;
}

function chooseDefaultStayTier(
  people: number,
  vibeFilter: TripVibe,
  stayOptions: Record<StayTierId, StayCalculation>
): StayTierId {
  if (vibeFilter === 'budget_backpacker') {
    return 'hostel';
  }
  if (people >= 6 && stayOptions.villa.totalNightsCostInr <= stayOptions.standard.totalNightsCostInr * 1.1) {
    return 'villa';
  }
  return 'standard';
}

function chooseDefaultTransport(
  options: TransportOptionEstimate[],
  transportFilter: TransportModeFilter,
  totalGroupBudgetInr: number,
  fixedNonTransportCostInr: number,
  days: number,
  surfaceDistanceKm: number
): TransportOptionEstimate {
  const available = options.filter((o) => o.available);
  const matchingCategory =
    transportFilter === 'any'
      ? available
      : available.filter((o) => o.category === transportFilter);

  const pool = matchingCategory.length > 0 ? matchingCategory : available;

  // Prefer options that fit within budget
  const fitting = pool.filter(
    (o) => fixedNonTransportCostInr + o.roundTripGroupInr <= totalGroupBudgetInr
  );

  if (fitting.length > 0) {
    if (transportFilter === 'any') {
      // Balance comfort and travel time for short trips
      if (days <= 4 && surfaceDistanceKm > 950) {
        const flight = fitting.find((o) => o.category === 'flight');
        if (flight) return flight;
      }
      const ac3 = fitting.find((o) => o.id === 'train_3ac');
      if (ac3) return ac3;
      const busAc = fitting.find((o) => o.id === 'bus_ac');
      if (busAc) return busAc;
    }
    // Otherwise pick the highest-comfort option that still fits comfortably
    return fitting[fitting.length - 1];
  }

  // If none fit strictly, pick the cheapest within the requested category (or overall)
  return [...pool].sort((a, b) => a.roundTripGroupInr - b.roundTripGroupInr)[0];
}

export function evaluateTrip(
  origin: OriginCity,
  destination: DestinationSpot,
  inputs: TripPlannerInputs,
  overrides?: {
    transportOptionId?: string;
    stayTierId?: StayTierId;
  }
): TripEvaluation {
  const straightLineKm = calculateHaversineKm(
    origin.lat,
    origin.lng,
    destination.lat,
    destination.lng
  );
  const surfaceDistanceKm = Math.max(45, Math.round(straightLineKm * 1.22));

  const totalGroupBudgetInr =
    inputs.budgetMode === 'total'
      ? inputs.budgetAmountInr
      : inputs.budgetAmountInr * inputs.people;

  const season = getSeasonMultiplier(destination, inputs.travelMonth);

  const stayOptions = buildStayCalculations(
    destination,
    inputs.people,
    inputs.nights,
    season.multiplier,
    season.note
  );

  const selectedStayTierId =
    overrides?.stayTierId ??
    chooseDefaultStayTier(inputs.people, inputs.vibeFilter, stayOptions);
  const selectedStay = stayOptions[selectedStayTierId];

  const vibeDailyMultiplier =
    inputs.vibeFilter === 'budget_backpacker'
      ? 0.88
      : inputs.vibeFilter === 'culture_food'
        ? 1.08
        : 1.0;

  const dailyExpensesPerPersonInr =
    Math.round(
      (destination.dailyFoodAndLocalPerPersonInr * vibeDailyMultiplier * inputs.days) / 10
    ) * 10;
  const dailyExpensesTotalInr = dailyExpensesPerPersonInr * inputs.people;

  const rawTransportOptions = buildTransportOptions(
    origin,
    destination,
    straightLineKm,
    surfaceDistanceKm,
    inputs.people,
    season.multiplier,
    inputs.transportFilter
  );

  const nonTransportCost = selectedStay.totalNightsCostInr + dailyExpensesTotalInr;

  const transportOptions = rawTransportOptions.map((opt) => ({
    ...opt,
    fitsRemainingBudget:
      opt.available && nonTransportCost + opt.roundTripGroupInr <= totalGroupBudgetInr,
  }));

  const overrideOption = overrides?.transportOptionId
    ? transportOptions.find((o) => o.id === overrides.transportOptionId && o.available)
    : undefined;

  const selectedTransport =
    overrideOption ??
    chooseDefaultTransport(
      transportOptions,
      inputs.transportFilter,
      totalGroupBudgetInr,
      nonTransportCost,
      inputs.days,
      surfaceDistanceKm
    );

  const totalTripCostInr =
    selectedTransport.roundTripGroupInr +
    selectedStay.totalNightsCostInr +
    dailyExpensesTotalInr;

  const costPerPersonInr = Math.round(totalTripCostInr / inputs.people);
  const budgetDeltaInr = totalGroupBudgetInr - totalTripCostInr;

  let budgetStatus: BudgetStatus = 'comfortable';
  if (budgetDeltaInr < 0) {
    budgetStatus = 'over';
  } else if (budgetDeltaInr < totalGroupBudgetInr * 0.12) {
    budgetStatus = 'tight';
  }

  const safeTotal = Math.max(1, totalTripCostInr);
  const transportPct = Math.round((selectedTransport.roundTripGroupInr / safeTotal) * 100);
  const stayPct = Math.round((selectedStay.totalNightsCostInr / safeTotal) * 100);
  const dailyPct = Math.max(0, 100 - transportPct - stayPct);

  // Fit score balances budget alignment, travel time vs trip days, vibe match, and season match
  let fitScore = 100;
  if (budgetDeltaInr < 0) {
    const overrunRatio = Math.abs(budgetDeltaInr) / Math.max(1, totalGroupBudgetInr);
    fitScore -= Math.min(55, Math.round(overrunRatio * 90));
  } else {
    fitScore += Math.min(12, Math.round((budgetDeltaInr / Math.max(1, totalGroupBudgetInr)) * 18));
  }

  // Penalize destinations where round-trip transit consumes too much of the trip duration
  const roundTripTransitHours = selectedTransport.oneWayHours * 2;
  const availableHours = inputs.days * 24;
  const transitShare = roundTripTransitHours / Math.max(24, availableHours);
  if (transitShare > 0.45) {
    fitScore -= 30;
  } else if (transitShare > 0.3) {
    fitScore -= 12;
  }

  if (inputs.vibeFilter !== 'all' && destination.vibes.includes(inputs.vibeFilter)) {
    fitScore += 14;
  } else if (inputs.vibeFilter !== 'all') {
    fitScore -= 16;
  }

  if (season.label === 'Ideal Window' || season.label === 'Peak Season') {
    fitScore += 8;
  } else if (season.label === 'Off-Peak / Monsoon') {
    fitScore -= 10;
  }

  if (inputs.transportFilter !== 'any' && selectedTransport.category !== inputs.transportFilter) {
    fitScore -= 18;
  }

  return {
    destination,
    origin,
    straightLineKm,
    surfaceDistanceKm,
    transportOptions,
    selectedTransport,
    stayOptions,
    selectedStay,
    dailyExpensesTotalInr,
    dailyExpensesPerPersonInr,
    totalTripCostInr,
    costPerPersonInr,
    totalGroupBudgetInr,
    budgetDeltaInr,
    budgetStatus,
    seasonFit: season.label,
    fitScore,
    breakdownPercents: {
      transport: transportPct,
      stay: stayPct,
      daily: dailyPct,
    },
  };
}

export function sortEvaluations(
  evaluations: TripEvaluation[],
  sortBy: SortOption
): TripEvaluation[] {
  const list = [...evaluations];
  switch (sortBy) {
    case 'cheapest':
      return list.sort((a, b) => a.totalTripCostInr - b.totalTripCostInr);
    case 'shortest_travel':
      return list.sort(
        (a, b) => a.selectedTransport.oneWayHours - b.selectedTransport.oneWayHours
      );
    case 'underrated':
      return list.sort((a, b) => {
        if (a.destination.isUnderratedGem !== b.destination.isUnderratedGem) {
          return a.destination.isUnderratedGem ? -1 : 1;
        }
        return b.fitScore - a.fitScore;
      });
    case 'best_fit':
    default:
      return list.sort((a, b) => b.fitScore - a.fitScore);
  }
}

export function validateDaysNights(
  nextDays: number,
  nextNights: number,
  changedField: 'days' | 'nights'
): { days: number; nights: number; validationNote?: string } {
  const clampedDays = Math.max(1, Math.min(21, Math.round(nextDays || 1)));

  if (changedField === 'days') {
    const defaultNights = Math.max(0, clampedDays - 1);
    // Keep nights within [max(0, days - 1), days]
    const clampedNights =
      nextNights >= Math.max(0, clampedDays - 1) && nextNights <= clampedDays
        ? nextNights
        : defaultNights;

    return {
      days: clampedDays,
      nights: clampedNights,
      validationNote:
        clampedNights !== nextNights
          ? `Adjusted to ${clampedDays}d / ${clampedNights}n so nights match trip days.`
          : undefined,
    };
  }

  const clampedNights = Math.max(0, Math.min(21, Math.round(nextNights || 0)));
  let adjustedDays = clampedDays;
  let finalNights = clampedNights;
  let note: string | undefined;

  if (clampedNights > clampedDays) {
    adjustedDays = Math.min(21, clampedNights);
    finalNights = Math.min(clampedNights, adjustedDays);
    note = `Extended days to ${adjustedDays} to accommodate ${finalNights} nights.`;
  } else if (clampedNights < Math.max(0, clampedDays - 1)) {
    finalNights = Math.max(0, clampedDays - 1);
    note = `For ${clampedDays} days, at least ${finalNights} nights are typically required.`;
  }

  return {
    days: adjustedDays,
    nights: finalNights,
    validationNote: note,
  };
}
