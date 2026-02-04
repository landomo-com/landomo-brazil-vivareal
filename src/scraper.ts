import axios, { AxiosInstance } from 'axios';
import { config, STATE_MAP, PROPERTY_TYPE_MAP, INCLUDE_FIELDS } from './config';
import { transformToStandard, parseVivaRealListing, StandardProperty } from './transformer';
import {
  VivaRealSearchParams,
  VivaRealSearchResult,
  SearchResult,
  BrazilListing,
} from './types';

/**
 * VivaReal Scraper
 * Uses the glue-api.vivareal.com API discovered via network capture
 * Returns JSON listings directly
 */
export class VivaRealScraper {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.vivareal.baseApi,
      timeout: config.vivareal.timeout,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
        'x-domain': 'www.vivareal.com.br',
        Referer: 'https://www.vivareal.com.br/',
      },
    });
  }

  /**
   * Build query parameters for the API
   */
  private buildParams(
    city: string,
    state: string,
    business: 'SALE' | 'RENTAL' = 'SALE',
    listingType: 'USED' | 'DEVELOPMENT' | 'ALL' = 'USED',
    page: number = 1,
    pageSize: number = 36,
    options: {
      propertyType?: string;
      minPrice?: number;
      maxPrice?: number;
      bedrooms?: number;
    } = {}
  ): VivaRealSearchParams {
    // Location ID format: BR>State>NULL>City
    const stateName = STATE_MAP[state.toUpperCase()] || state;
    const locationId = `BR>${stateName}>NULL>${city}`;

    const params: VivaRealSearchParams = {
      business,
      listingType,
      addressCity: city,
      addressState: stateName,
      addressLocationId: locationId,
      size: pageSize,
      from: (page - 1) * pageSize,
      includeFields: INCLUDE_FIELDS,
      page,
    };

    if (options.propertyType) {
      const mappedType = PROPERTY_TYPE_MAP[options.propertyType.toLowerCase()];
      if (mappedType) {
        params.unitTypes = mappedType;
      }
    }

    if (options.minPrice) {
      params.priceMin = options.minPrice;
    }

    if (options.maxPrice) {
      params.priceMax = options.maxPrice;
    }

    if (options.bedrooms) {
      params.bedrooms = options.bedrooms;
    }

    return params;
  }

  /**
   * Search for listings
   */
  async search(
    city: string,
    state: string = 'SP',
    business: 'SALE' | 'RENTAL' = 'SALE',
    listingType: 'USED' | 'DEVELOPMENT' | 'ALL' = 'USED',
    page: number = 1,
    pageSize: number = 36,
    options: {
      propertyType?: string;
      minPrice?: number;
      maxPrice?: number;
      bedrooms?: number;
    } = {}
  ): Promise<SearchResult> {
    const params = this.buildParams(
      city,
      state,
      business,
      listingType,
      page,
      pageSize,
      options
    );

    if (config.debug) {
      console.log('Search params:', params);
    }

    try {
      const response = await this.client.get<VivaRealSearchResult>('', { params });
      const data = response.data;

      const searchData = data.search?.result || {};
      const totalCount = searchData.totalCount || 0;
      const rawListings = searchData.listings || [];

      const listings: BrazilListing[] = [];
      for (const item of rawListings) {
        try {
          const listing = parseVivaRealListing(item);
          listings.push(listing);
        } catch (error) {
          console.warn('Failed to parse listing:', error);
          continue;
        }
      }

      return {
        total_count: totalCount,
        listings,
        page,
        page_size: pageSize,
        search_params: params,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('API Error:', error.response?.status, error.response?.statusText);
        console.error('Response data:', error.response?.data);
      }
      throw error;
    }
  }

  /**
   * Iterate through all listings with pagination
   */
  async *searchAll(
    city: string,
    state: string = 'SP',
    business: 'SALE' | 'RENTAL' = 'SALE',
    maxPages: number = 10,
    options: {
      propertyType?: string;
      minPrice?: number;
      maxPrice?: number;
      bedrooms?: number;
      listingType?: 'USED' | 'DEVELOPMENT' | 'ALL';
    } = {}
  ): AsyncGenerator<BrazilListing> {
    let page = 1;
    const listingType = options.listingType || 'USED';

    while (page <= maxPages) {
      if (config.debug) {
        console.log(`Fetching page ${page}...`);
      }

      const result = await this.search(
        city,
        state,
        business,
        listingType,
        page,
        config.vivareal.pageSize,
        options
      );

      for (const listing of result.listings) {
        yield listing;
      }

      // Check if we've reached the end
      if (result.listings.length === 0 || page * config.vivareal.pageSize >= result.total_count) {
        break;
      }

      page++;

      // Rate limiting
      await sleep(config.requestDelayMs);
    }
  }
}

/**
 * Send property to Landomo Core Service
 * (Replaces @landomo/core sendToCoreService)
 */
async function sendToCoreService(payload: {
  portal: string;
  portal_id: string;
  country: string;
  data: StandardProperty;
  raw_data: any;
}): Promise<void> {
  if (!config.apiKey) {
    if (config.debug) {
      console.log('Skipping Core Service upload (no API key)');
    }
    return;
  }

  try {
    await axios.post(
      `${config.apiUrl}/properties/ingest`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Core Service Error:', error.response?.status, error.response?.data);
    }
    throw error;
  }
}

/**
 * Main scraper function
 */
async function scrape() {
  console.log('Starting VivaReal scraper for Brazil');
  console.log(`City: ${config.search.city}`);
  console.log(`State: ${config.search.state}`);
  console.log(`Business: ${config.search.business}`);
  console.log(`Listing Type: ${config.search.listingType}`);

  const scraper = new VivaRealScraper();
  let processedCount = 0;
  let errorCount = 0;

  try {
    const searchOptions: any = {};

    if (config.search.propertyType) {
      searchOptions.propertyType = config.search.propertyType;
    }
    if (config.search.minPrice) {
      searchOptions.minPrice = config.search.minPrice;
    }
    if (config.search.maxPrice) {
      searchOptions.maxPrice = config.search.maxPrice;
    }
    if (config.search.bedrooms) {
      searchOptions.bedrooms = config.search.bedrooms;
    }
    if (config.search.listingType) {
      searchOptions.listingType = config.search.listingType;
    }

    for await (const listing of scraper.searchAll(
      config.search.city,
      config.search.state,
      config.search.business,
      config.vivareal.maxPages,
      searchOptions
    )) {
      try {
        const standardized = transformToStandard(listing);

        // Send to Landomo Core Service
        if (config.apiKey) {
          await sendToCoreService({
            portal: config.portal,
            portal_id: listing.id,
            country: config.country,
            data: standardized,
            raw_data: listing,
          });
        }

        processedCount++;

        if (config.debug || processedCount % 10 === 0) {
          console.log(`Processed ${processedCount} listings`);
        }

        // Rate limiting
        await sleep(config.requestDelayMs);
      } catch (error) {
        errorCount++;
        console.error(`Error processing listing ${listing.id}:`, error);
        // Continue with next listing
      }
    }

    console.log('\nScraping completed successfully');
    console.log(`Total processed: ${processedCount}`);
    console.log(`Total errors: ${errorCount}`);
  } catch (error) {
    console.error('Scraping failed:', error);
    process.exit(1);
  }
}

/**
 * Utility: Sleep for rate limiting
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Run scraper if executed directly
if (require.main === module) {
  scrape();
}
