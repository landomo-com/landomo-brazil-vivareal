# Landomo Scraper: Brazil - VivaReal

Scraper for **VivaReal** (vivareal.com.br) in **Brazil**.

## Overview

This scraper extracts real estate listings from VivaReal and sends them to the Landomo Core Service for standardization and storage.

VivaReal is one of Brazil's largest real estate portals, offering both sale and rental listings across all major Brazilian cities.

**Portal URL**: https://www.vivareal.com.br
**Country**: Brazil
**Status**: Production Ready
**API**: Uses glue-api.vivareal.com (discovered via network capture)

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env and add your LANDOMO_API_KEY
   ```

3. **Run scraper**:
   ```bash
   npm start
   ```

4. **Development mode** (auto-reload):
   ```bash
   npm run dev
   ```

## Configuration

See `.env.example` for all configuration options.

Required:
- `LANDOMO_API_KEY` - API key for Landomo Core Service

Search Configuration:
- `CITY` - City name (default: "São Paulo")
- `STATE` - State code: SP, RJ, MG, etc. (default: "SP")
- `BUSINESS` - SALE or RENTAL (default: "SALE")
- `LISTING_TYPE` - USED, DEVELOPMENT, or ALL (default: "USED")
- `PROPERTY_TYPE` - apartamento, casa, terreno, comercial (optional)
- `MIN_PRICE` / `MAX_PRICE` - Price filters (optional)
- `BEDROOMS` - Number of bedrooms filter (optional)

Performance:
- `DEBUG=true` - Enable debug logging
- `REQUEST_DELAY_MS` - Delay between requests (default: 1000ms)
- `PAGE_SIZE` - Results per page (default: 36, max: 100)
- `MAX_PAGES` - Maximum pages to scrape (default: 10)

## Architecture

This scraper follows the standard Landomo scraper pattern:

```
Portal → Scraper → Transformer → Core Service → Core DB
```

### Files

- `src/scraper.ts` - Main scraping logic
- `src/transformer.ts` - Portal data → StandardProperty conversion
- `src/types.ts` - TypeScript type definitions
- `src/config.ts` - Configuration management

## Development

### Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

## Portal-Specific Notes

### API Details

VivaReal uses a public JSON API (`glue-api.vivareal.com`) that returns structured listing data:

- **Endpoint**: `https://glue-api.vivareal.com/v2/listings`
- **Method**: GET
- **Authentication**: None required
- **Rate Limiting**: Recommended 1000ms between requests

### Brazilian Property Fields

The scraper captures Brazil-specific fields:

- **Condominium Fee** (`condo_fee`) - Monthly condo fees
- **IPTU** (`iptu`) - Monthly property tax
- **Total Monthly** (`total_monthly`) - For rentals: rent + condo + IPTU
- **Suites** - Bedrooms with ensuite bathrooms
- **Usable Area** vs **Total Area** - Brazilian distinction

### Supported Cities

Major Brazilian cities with state codes:

- São Paulo (SP)
- Rio de Janeiro (RJ)
- Belo Horizonte (MG)
- Brasília (DF)
- Curitiba (PR)
- Porto Alegre (RS)
- Salvador (BA)
- Fortaleza (CE)
- Recife (PE)
- And more...

### Property Types

- `apartamento` - Apartment/Flat
- `casa` - House
- `cobertura` - Penthouse
- `terreno` - Land
- `comercial` - Commercial property
- `fazenda` - Farm
- `flat` - Serviced apartment
- `studio` - Studio apartment

## Deployment

This scraper is deployed via GitHub Actions on every push to `main`.

See `.github/workflows/deploy.yml` for deployment configuration.

## Contributing

See the main [Landomo Registry](https://github.com/landomo-com/landomo-registry) for contribution guidelines.

## License

UNLICENSED - Internal use only
