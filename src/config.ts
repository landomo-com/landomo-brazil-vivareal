import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Landomo Core Service
  apiUrl: process.env.LANDOMO_API_URL || 'https://core.landomo.com/api/v1',
  apiKey: process.env.LANDOMO_API_KEY || '',

  // Scraper Identity
  portal: 'vivareal',
  country: 'brazil',

  // Scraper Behavior
  debug: process.env.DEBUG === 'true',
  requestDelayMs: parseInt(process.env.REQUEST_DELAY_MS || '1000'),
  maxConcurrentRequests: parseInt(process.env.MAX_CONCURRENT_REQUESTS || '5'),

  // VivaReal API Configuration
  vivareal: {
    baseApi: 'https://glue-api.vivareal.com/v2/listings',
    timeout: 30000,
    pageSize: parseInt(process.env.PAGE_SIZE || '36'),
    maxPages: parseInt(process.env.MAX_PAGES || '10'),
  },

  // Search Configuration
  search: {
    city: process.env.CITY || 'São Paulo',
    state: process.env.STATE || 'SP',
    business: (process.env.BUSINESS || 'SALE') as 'SALE' | 'RENTAL',
    listingType: (process.env.LISTING_TYPE || 'USED') as 'USED' | 'DEVELOPMENT' | 'ALL',
    propertyType: process.env.PROPERTY_TYPE,
    minPrice: process.env.MIN_PRICE ? parseInt(process.env.MIN_PRICE) : undefined,
    maxPrice: process.env.MAX_PRICE ? parseInt(process.env.MAX_PRICE) : undefined,
    bedrooms: process.env.BEDROOMS ? parseInt(process.env.BEDROOMS) : undefined,
  },

  // Optional: Scraper Database (Tier 1)
  scraperDb: {
    host: process.env.SCRAPER_DB_HOST,
    port: parseInt(process.env.SCRAPER_DB_PORT || '5432'),
    database: process.env.SCRAPER_DB_NAME,
    user: process.env.SCRAPER_DB_USER,
    password: process.env.SCRAPER_DB_PASSWORD,
  },
};

// Brazilian state mapping
export const STATE_MAP: Record<string, string> = {
  SP: 'Sao Paulo',
  RJ: 'Rio de Janeiro',
  MG: 'Minas Gerais',
  BA: 'Bahia',
  PR: 'Parana',
  RS: 'Rio Grande do Sul',
  PE: 'Pernambuco',
  CE: 'Ceara',
  SC: 'Santa Catarina',
  GO: 'Goias',
  DF: 'Distrito Federal',
  ES: 'Espirito Santo',
};

// Property type mapping
export const PROPERTY_TYPE_MAP: Record<string, string> = {
  apartamento: 'APARTMENT',
  apartment: 'APARTMENT',
  casa: 'HOME',
  house: 'HOME',
  terreno: 'ALLOTMENT_LAND',
  land: 'ALLOTMENT_LAND',
  comercial: 'COMMERCIAL_PROPERTY',
  commercial: 'COMMERCIAL_PROPERTY',
};

// Standard include fields for comprehensive data
export const INCLUDE_FIELDS =
  'search(result(listings(listing(displayAddressType,amenities,usableAreas,' +
  'constructionStatus,listingType,description,title,stamps,createdAt,floors,' +
  'unitTypes,nonActivationReason,providerId,propertyType,unitSubTypes,' +
  'unitsOnTheFloor,legacyId,id,portal,unitFloor,parkingSpaces,updatedAt,' +
  'address,suites,publicationType,externalId,bathrooms,usages,totalAreas,' +
  'advertiserId,advertiserContact,whatsappNumber,bedrooms,acceptExchange,' +
  'pricingInfos,showPrice,resale,buildings,capacityLimit,status),' +
  'account(id,name,logoUrl,licenseNumber,showAddress,legacyVivarealId,' +
  'legacyZapId,minisite),medias,accountLink,link)),totalCount))';

// Validate required config
if (!config.apiKey && process.env.NODE_ENV !== 'test') {
  console.warn('WARNING: LANDOMO_API_KEY is not set');
}
