/**
 * VivaReal-specific types
 * Based on the glue-api.vivareal.com API response structure
 */

export interface VivaRealSearchParams {
  business: 'SALE' | 'RENTAL';
  listingType: 'USED' | 'DEVELOPMENT' | 'ALL';
  addressCity: string;
  addressState: string;
  addressLocationId: string;
  size: number;
  from: number;
  includeFields: string;
  page: number;
  unitTypes?: string;
  priceMin?: number;
  priceMax?: number;
  bedrooms?: number;
}

export interface VivaRealPricingInfo {
  businessType: 'SALE' | 'RENTAL';
  price?: number;
  rentalInfo?: {
    price?: number;
  };
  monthlyCondoFee?: number | string;
  yearlyIptu?: number | string;
}

export interface VivaRealAddress {
  street?: string;
  streetNumber?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  point?: {
    lat: number;
    lon: number;
  };
}

export interface VivaRealListing {
  id: string;
  title?: string;
  description?: string;
  displayAddressType?: string;
  amenities?: string[];
  usableAreas?: number[];
  totalAreas?: number[];
  bedrooms?: number;
  bathrooms?: number;
  suites?: number;
  parkingSpaces?: number;
  unitTypes?: string[];
  propertyType?: string;
  address?: VivaRealAddress;
  pricingInfos?: VivaRealPricingInfo[];
  advertiserContact?: {
    phones?: string[];
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface VivaRealAccount {
  id?: string;
  name?: string;
  logoUrl?: string;
  licenseNumber?: string;
}

export interface VivaRealMedia {
  url?: string;
  type?: string;
}

export interface VivaRealLink {
  href?: string;
}

export interface VivaRealListingItem {
  listing?: VivaRealListing;
  account?: VivaRealAccount;
  medias?: VivaRealMedia[];
  link?: VivaRealLink;
  accountLink?: any;
}

export interface VivaRealSearchResult {
  search?: {
    result?: {
      listings?: VivaRealListingItem[];
      totalCount?: number;
    };
  };
}

export interface BrazilListing {
  id: string;
  source: string;
  url: string;
  title: string;
  price?: number;
  price_currency: string;
  condo_fee?: number;
  iptu?: number;
  total_monthly?: number;
  transaction_type: 'sale' | 'rent';
  property_type?: string;
  bedrooms?: number;
  bathrooms?: number;
  suites?: number;
  parking_spaces?: number;
  total_area_m2?: number;
  usable_area_m2?: number;
  address?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  amenities?: string[];
  images?: string[];
  advertiser_name?: string;
  advertiser_phone?: string;
  scraped_at?: Date;
}

export interface SearchResult {
  total_count: number;
  listings: BrazilListing[];
  page: number;
  page_size: number;
  search_params: any;
}
