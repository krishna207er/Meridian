import { INDIAN_ORIGINS } from '../data/indianCities';
import { INDIAN_DESTINATIONS } from '../data/destinations';
import { DestinationSpot, OriginCity } from '../types/trip';

/**
 * Modular data provider contract.
 * Swap StaticSeedTravelDataProvider with a live backend aggregator
 * (IRCTC/rail, RedBus/bus, aviation/flights, hotel inventory) without changing UI logic.
 */
export interface TravelDataProvider {
  readonly sourceName: string;
  getOrigins(): OriginCity[];
  getDestinations(): DestinationSpot[];
  getOriginById(id: string): OriginCity | undefined;
  getDestinationById(id: string): DestinationSpot | undefined;
}

class StaticSeedTravelDataProvider implements TravelDataProvider {
  readonly sourceName = 'Meridian Curated India Dataset';

  getOrigins(): OriginCity[] {
    return INDIAN_ORIGINS;
  }

  getDestinations(): DestinationSpot[] {
    return INDIAN_DESTINATIONS;
  }

  getOriginById(id: string): OriginCity | undefined {
    return INDIAN_ORIGINS.find((city) => city.id === id);
  }

  getDestinationById(id: string): DestinationSpot | undefined {
    return INDIAN_DESTINATIONS.find((dest) => dest.id === id);
  }
}

export const travelDataProvider: TravelDataProvider = new StaticSeedTravelDataProvider();
