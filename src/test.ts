import { VivaRealScraper } from './scraper';

/**
 * Test the VivaReal scraper
 */
async function testVivaReal() {
  const scraper = new VivaRealScraper();

  console.log('='.repeat(60));
  console.log('Testing VivaReal Scraper');
  console.log('='.repeat(60));

  try {
    // Test 1: São Paulo - Sale - Apartments
    console.log('\n1. São Paulo - Sale - Apartments');
    const result1 = await scraper.search(
      'São Paulo',
      'SP',
      'SALE',
      'USED',
      1,
      10,
      { propertyType: 'apartamento' }
    );
    console.log(`   Total listings: ${result1.total_count.toLocaleString()}`);
    console.log(`   Retrieved: ${result1.listings.length}`);
    if (result1.listings.length > 0) {
      const sample = result1.listings[0];
      console.log(`   Sample: ${sample.title.substring(0, 50)}...`);
      console.log(`   Price: R$ ${sample.price?.toLocaleString() || 'N/A'}`);
      console.log(`   Location: ${sample.neighborhood}, ${sample.city}`);
      console.log(`   URL: ${sample.url}`);
    }

    // Test 2: Rio de Janeiro - Rentals
    console.log('\n2. Rio de Janeiro - Rental');
    const result2 = await scraper.search(
      'Rio de Janeiro',
      'RJ',
      'RENTAL',
      'USED',
      1,
      10
    );
    console.log(`   Total listings: ${result2.total_count.toLocaleString()}`);
    console.log(`   Retrieved: ${result2.listings.length}`);
    if (result2.listings.length > 0) {
      const sample = result2.listings[0];
      console.log(`   Sample: ${sample.title.substring(0, 50)}...`);
      console.log(`   Rent: R$ ${sample.price?.toLocaleString() || 'N/A'}/month`);
      if (sample.total_monthly) {
        console.log(`   Total: R$ ${sample.total_monthly.toLocaleString()}/month`);
      }
      console.log(`   Location: ${sample.neighborhood}, ${sample.city}`);
    }

    // Test 3: Belo Horizonte - Houses for Sale
    console.log('\n3. Belo Horizonte - Houses for Sale');
    const result3 = await scraper.search(
      'Belo Horizonte',
      'MG',
      'SALE',
      'USED',
      1,
      10,
      { propertyType: 'casa' }
    );
    console.log(`   Total listings: ${result3.total_count.toLocaleString()}`);
    console.log(`   Retrieved: ${result3.listings.length}`);
    if (result3.listings.length > 0) {
      const sample = result3.listings[0];
      console.log(`   Sample: ${sample.title.substring(0, 50)}...`);
      console.log(`   Price: R$ ${sample.price?.toLocaleString() || 'N/A'}`);
      console.log(`   Bedrooms: ${sample.bedrooms || 'N/A'}`);
      console.log(`   Area: ${sample.total_area_m2 || sample.usable_area_m2 || 'N/A'} m²`);
    }

    // Test 4: Pagination test - São Paulo rentals (first 2 pages)
    console.log('\n4. Pagination Test - São Paulo Rentals (2 pages)');
    let count = 0;
    for await (const listing of scraper.searchAll('São Paulo', 'SP', 'RENTAL', 2)) {
      count++;
      if (count <= 3) {
        console.log(`   [${count}] ${listing.title.substring(0, 40)}... - R$ ${listing.price?.toLocaleString()}`);
      }
    }
    console.log(`   Total listings retrieved: ${count}`);

    console.log('\n' + '='.repeat(60));
    console.log('✓ All tests passed successfully!');
    console.log('='.repeat(60));

    return true;
  } catch (error) {
    console.error('\n✗ Test failed:', error);
    throw error;
  }
}

// Run tests
if (require.main === module) {
  testVivaReal()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Test failed:', error);
      process.exit(1);
    });
}

export { testVivaReal };
