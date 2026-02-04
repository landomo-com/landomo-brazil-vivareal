import { BrazilListing, VivaRealListingItem } from './types';

// StandardProperty type (normally from @landomo/core)
export interface StandardProperty {
  title: string;
  price: number;
  currency: string;
  property_type: string;
  transaction_type: string;
  location: {
    address: string;
    city: string;
    state?: string;
    postal_code?: string;
    country: string;
    coordinates?: {
      lat: number;
      lon: number;
    };
  };
  details: {
    bedrooms: number;
    bathrooms: number;
    sqm: number;
    rooms: number;
  };
  features: string[];
  amenities: Record<string, boolean>;
  country_specific: Record<string, any>;
  images: string[];
  description: string;
  url: string;
  status: string;
}

/**
 * Transform VivaReal API response to standardized format
 */
export function transformToStandard(brazilListing: BrazilListing): StandardProperty {
  const standardized: StandardProperty = {
    // Basic Information
    title: brazilListing.title,
    price: brazilListing.price || 0,
    currency: 'BRL',
    property_type: normalizePropertyType(brazilListing.property_type),
    transaction_type: brazilListing.transaction_type,

    // Location
    location: {
      address: brazilListing.address || '',
      city: brazilListing.city || '',
      state: brazilListing.state || '',
      postal_code: brazilListing.zip_code,
      country: 'brazil',
      coordinates: brazilListing.latitude && brazilListing.longitude
        ? {
            lat: brazilListing.latitude,
            lon: brazilListing.longitude,
          }
        : undefined,
    },

    // Details
    details: {
      bedrooms: brazilListing.bedrooms || 0,
      bathrooms: brazilListing.bathrooms || 0,
      sqm: brazilListing.usable_area_m2 || brazilListing.total_area_m2 || 0,
      rooms: calculateTotalRooms(brazilListing),
    },

    // Features & Amenities
    features: brazilListing.amenities || [],
    amenities: detectAmenities(brazilListing.amenities || []),

    // Country-Specific Fields for Brazil
    country_specific: {
      // Brazilian-specific fields
      condo_fee: brazilListing.condo_fee,
      iptu: brazilListing.iptu,
      total_monthly: brazilListing.total_monthly,
      suites: brazilListing.suites,
      parking_spaces: brazilListing.parking_spaces,
      usable_area_m2: brazilListing.usable_area_m2,
      total_area_m2: brazilListing.total_area_m2,
      neighborhood: brazilListing.neighborhood,
      property_type_pt: brazilListing.property_type,
    },

    // Media
    images: brazilListing.images || [],
    description: brazilListing.description || '',

    // Metadata
    url: brazilListing.url,
    status: 'active',
  };

  return standardized;
}

/**
 * Parse VivaReal API listing item to BrazilListing
 */
export function parseVivaRealListing(item: VivaRealListingItem): BrazilListing {
  const listing = item.listing || ({} as any);
  const account = item.account || ({} as any);
  const medias = item.medias || [];
  const link = item.link || ({} as any);

  // Extract pricing
  const pricingInfos = listing.pricingInfos || [];
  let price: number | undefined;
  let condoFee: number | undefined;
  let iptu: number | undefined;
  let transactionType: 'sale' | 'rent' = 'sale';

  for (const pricing of pricingInfos) {
    if (pricing.businessType === 'SALE') {
      price = pricing.price ? parseFloat(pricing.price.toString()) : undefined;
      transactionType = 'sale';
    } else if (pricing.businessType === 'RENTAL') {
      price = pricing.rentalInfo?.price
        ? parseFloat(pricing.rentalInfo.price.toString())
        : undefined;
      transactionType = 'rent';
    }

    if (pricing.monthlyCondoFee) {
      try {
        condoFee = parseFloat(pricing.monthlyCondoFee.toString());
      } catch (e) {
        // Ignore parse errors
      }
    }

    if (pricing.yearlyIptu) {
      try {
        iptu = parseFloat(pricing.yearlyIptu.toString()) / 12; // Monthly IPTU
      } catch (e) {
        // Ignore parse errors
      }
    }
  }

  // Extract address
  const address = listing.address || {};
  const addressParts: string[] = [];
  if (address.street) addressParts.push(address.street);
  if (address.streetNumber) addressParts.push(address.streetNumber);
  if (address.neighborhood) addressParts.push(address.neighborhood);

  // Extract areas
  const usableAreas = listing.usableAreas || [];
  const totalAreas = listing.totalAreas || [];
  const usableArea = usableAreas.length > 0 ? usableAreas[0] : undefined;
  const totalArea = totalAreas.length > 0 ? totalAreas[0] : undefined;

  // Extract images
  const images: string[] = [];
  for (const media of medias) {
    if (media.url) {
      images.push(media.url);
    }
  }

  // Build URL
  const url = link.href
    ? `https://www.vivareal.com.br${link.href}`
    : `https://www.vivareal.com.br/imovel/${listing.id}`;

  // Property type mapping
  const unitTypes = listing.unitTypes || [];
  const propertyTypeMap: Record<string, string> = {
    APARTMENT: 'apartamento',
    HOME: 'casa',
    ALLOTMENT_LAND: 'terreno',
    COMMERCIAL_PROPERTY: 'comercial',
    FARM: 'fazenda',
    PENTHOUSE: 'cobertura',
    FLAT: 'flat',
    STUDIO: 'studio',
  };
  const propertyType = unitTypes.length > 0
    ? propertyTypeMap[unitTypes[0]] || unitTypes[0].toLowerCase()
    : undefined;

  // Calculate total monthly cost for rentals
  const totalMonthly =
    transactionType === 'rent'
      ? (price || 0) + (condoFee || 0) + (iptu || 0)
      : undefined;

  // Extract advertiser phone
  const phones = listing.advertiserContact?.phones || [];
  const advertiserPhone = phones.length > 0 ? phones[0] : undefined;

  return {
    id: listing.id || '',
    source: 'vivareal',
    url,
    title: listing.title || '',
    price,
    price_currency: 'BRL',
    condo_fee: condoFee,
    iptu,
    total_monthly: totalMonthly,
    transaction_type: transactionType,
    property_type: propertyType,
    bedrooms: listing.bedrooms,
    bathrooms: listing.bathrooms,
    suites: listing.suites,
    parking_spaces: listing.parkingSpaces,
    total_area_m2: totalArea,
    usable_area_m2: usableArea,
    address: addressParts.length > 0 ? addressParts.join(', ') : undefined,
    neighborhood: address.neighborhood,
    city: address.city,
    state: address.state,
    zip_code: address.zipCode,
    latitude: address.point?.lat,
    longitude: address.point?.lon,
    description: listing.description,
    amenities: listing.amenities || [],
    images: images.slice(0, 10), // Limit to 10 images
    advertiser_name: account.name,
    advertiser_phone: advertiserPhone,
    scraped_at: new Date(),
  };
}

/**
 * Normalize property type to standard values
 */
function normalizePropertyType(propertyType?: string): string {
  if (!propertyType) return 'other';

  const typeMap: Record<string, string> = {
    apartamento: 'apartment',
    casa: 'house',
    cobertura: 'penthouse',
    terreno: 'land',
    comercial: 'commercial',
    fazenda: 'farm',
    flat: 'apartment',
    studio: 'apartment',
    kitnet: 'apartment',
  };

  return typeMap[propertyType.toLowerCase()] || 'other';
}

/**
 * Calculate total rooms
 */
function calculateTotalRooms(listing: BrazilListing): number {
  let total = listing.bedrooms || 0;

  // In Brazil, typically count living room, dining room, etc.
  // Add 1-2 additional rooms for common areas
  if (total > 0) {
    total += 1; // Add living room
  }

  return total;
}

/**
 * Detect amenities from features list
 */
function detectAmenities(features: string[]): Record<string, boolean> {
  const featuresLower = features.map((f) => f.toLowerCase());

  return {
    has_parking: featuresLower.some((f) =>
      f.includes('garagem') || f.includes('parking') || f.includes('vaga')
    ),
    has_balcony: featuresLower.some((f) =>
      f.includes('varanda') || f.includes('balcony') || f.includes('sacada')
    ),
    has_garden: featuresLower.some((f) =>
      f.includes('jardim') || f.includes('garden')
    ),
    has_pool: featuresLower.some((f) =>
      f.includes('piscina') || f.includes('pool')
    ),
    has_gym: featuresLower.some((f) =>
      f.includes('academia') || f.includes('gym')
    ),
    has_elevator: featuresLower.some((f) =>
      f.includes('elevador') || f.includes('elevator')
    ),
    has_security: featuresLower.some((f) =>
      f.includes('segurança') || f.includes('security') || f.includes('portaria')
    ),
    has_furnished: featuresLower.some((f) =>
      f.includes('mobiliado') || f.includes('furnished')
    ),
  };
}
