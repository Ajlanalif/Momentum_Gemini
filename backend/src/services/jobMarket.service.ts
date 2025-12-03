import axios from 'axios';

// Cache TTL: 2 days in milliseconds
const CACHE_TTL_MS = 2 * 24 * 60 * 60 * 1000; // 172800000ms

interface JobMarketData {
  jobCount: number;
  avgSalary?: {
    min: number;
    max: number;
    currency: string;
  };
  remoteRatio: {
    remote: number;
    onSite: number;
  };
  topLocations: Array<{ city: string; state: string; country?: string; count: number; isBangladesh?: boolean }>;
  topCompanies: Array<{ name: string; count: number; isBangladesh?: boolean }>;
  cached: boolean;
  cacheExpiresAt?: string;
}

interface CacheEntry {
  data: JobMarketData;
  timestamp: number;
}

// In-memory cache: Map<skillName, CacheEntry>
const cache = new Map<string, CacheEntry>();

// JSearch API configuration
const JSEARCH_API_KEY = process.env.JSEARCH_API_KEY;
// JSearch API endpoint from OpenWebNinja
// Documentation: https://www.openwebninja.com/api/jsearch/docs
// Base URL: https://api.openwebninja.com/jsearch
const JSEARCH_API_BASE_URL = process.env.JSEARCH_API_URL || 'https://api.openwebninja.com/jsearch';

/**
 * Normalize skill name for cache key (lowercase, trim)
 */
function normalizeSkillName(skillName: string): string {
  return skillName.toLowerCase().trim();
}

/**
 * Check if cache entry is still valid (not expired)
 */
function isCacheValid(entry: CacheEntry): boolean {
  const now = Date.now();
  return (now - entry.timestamp) < CACHE_TTL_MS;
}

/**
 * Fetch job market data from JSearch API
 */
async function fetchFromAPI(skillName: string): Promise<JobMarketData> {
  if (!JSEARCH_API_KEY) {
    console.error('JSEARCH_API_KEY is not configured in environment variables');
    throw new Error('JSEARCH_API_KEY is not configured');
  }

  // Log API key status (masked for security)
  const maskedKey = JSEARCH_API_KEY.substring(0, 8) + '...' + JSEARCH_API_KEY.substring(JSEARCH_API_KEY.length - 4);
  console.log(`Using JSEARCH_API_KEY: ${maskedKey} (length: ${JSEARCH_API_KEY.length})`);

  try {
    // Enhance the query to be more specific for job searches
    // The API should filter by the skill name, but we'll use the original skill name
    // to ensure we get results specific to that skill
    const enhancedQuery = skillName.trim();
    
    // Note: We use the skill name as-is to ensure the API filters correctly
    // If the API is returning the same results for all skills, it may be an API issue
    
    // Try the search endpoint - adjust based on actual API documentation
    const searchEndpoint = `${JSEARCH_API_BASE_URL}/search`;
    const queryParams = {
      query: enhancedQuery,
      page: 1,
      num_pages: 1, // Limit to first page to reduce API usage
    };
    
    console.log(`========== Fetching Job Market Data ==========`);
    console.log(`Original Skill Name: "${skillName}"`);
    console.log(`Enhanced Query: "${enhancedQuery}"`);
    console.log(`API URL: ${searchEndpoint}`);
    console.log(`Query Parameters:`, JSON.stringify(queryParams, null, 2));
    
    const response = await axios.get(searchEndpoint, {
      params: queryParams,
      headers: {
        'X-API-Key': JSEARCH_API_KEY,
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 second timeout (increased from 10s for slow API responses)
    });

    console.log(`API Response status: ${response.status}`);
    console.log(`API Response data keys:`, Object.keys(response.data || {}));
    
    const jobs = response.data?.data || [];
    const totalJobs = response.data?.total_jobs || jobs.length;
    
    console.log(`Found ${jobs.length} jobs in response, total_jobs: ${totalJobs}`);
    console.log(`First 3 job titles (to verify query worked):`, jobs.slice(0, 3).map((j: any) => j.job_title || j.title || 'N/A'));
    
    // Validate that jobs match the skill query
    if (jobs.length > 0) {
      const skillNameLower = skillName.toLowerCase();
      const matchingJobs = jobs.filter((job: any) => {
        const title = (job.job_title || job.title || '').toLowerCase();
        const description = (job.job_description || job.description || '').toLowerCase();
        return title.includes(skillNameLower) || description.includes(skillNameLower);
      });
      const matchPercentage = (matchingJobs.length / jobs.length) * 100;
      console.log(`Query validation: ${matchingJobs.length}/${jobs.length} jobs (${matchPercentage.toFixed(1)}%) appear to match skill "${skillName}"`);
      
      if (matchPercentage < 30 && jobs.length > 5) {
        console.warn(`⚠️  WARNING: Low match rate for skill "${skillName}". API may not be filtering correctly by query parameter.`);
      }
    }
    console.log(`=============================================`);

    // Calculate average salary
    let totalMinSalary = 0;
    let totalMaxSalary = 0;
    let salaryCount = 0;
    const salaries: Array<{ min: number; max: number; currency: string }> = [];

    // Track remote vs on-site
    let remoteCount = 0;
    let onSiteCount = 0;

    // Track locations - store full location data
    const locationMap = new Map<string, { city: string; state: string; country: string; count: number }>();

    // Track companies with their locations to identify Bangladeshi companies
    const companyMap = new Map<string, number>();
    const companyLocationsMap = new Map<string, Set<string>>(); // Track which locations each company has jobs in

    jobs.forEach((job: any) => {
      // Salary data
      if (job.job_min_salary && job.job_max_salary && job.job_salary_currency) {
        totalMinSalary += job.job_min_salary;
        totalMaxSalary += job.job_max_salary;
        salaryCount++;
        salaries.push({
          min: job.job_min_salary,
          max: job.job_max_salary,
          currency: job.job_salary_currency,
        });
      }

      // Remote vs on-site
      if (job.job_is_remote) {
        remoteCount++;
      } else {
        onSiteCount++;
      }

      // Location tracking - include country if available
      if (job.job_city && (job.job_state || job.job_country)) {
        const stateOrCountry = job.job_state || job.job_country || '';
        const locationKey = `${job.job_city}, ${stateOrCountry}`;
        const existing = locationMap.get(locationKey);
        const locationData = {
          city: job.job_city,
          state: job.job_state || '',
          country: job.job_country || stateOrCountry,
          count: (existing?.count || 0) + 1
        };
        locationMap.set(locationKey, locationData);
      }

      // Company tracking with location association
      if (job.employer_name) {
        companyMap.set(job.employer_name, (companyMap.get(job.employer_name) || 0) + 1);
        
        // Track company locations to identify Bangladeshi companies
        if (job.job_city && (job.job_state || job.job_country)) {
          const locationKey = `${job.job_city}, ${job.job_state || job.job_country || ''}`;
          if (!companyLocationsMap.has(job.employer_name)) {
            companyLocationsMap.set(job.employer_name, new Set());
          }
          companyLocationsMap.get(job.employer_name)!.add(locationKey);
        }
      }
    });

    // Calculate average salary
    let avgSalary: { min: number; max: number; currency: string } | undefined;
    if (salaryCount > 0) {
      const avgMin = Math.round(totalMinSalary / salaryCount);
      const avgMax = Math.round(totalMaxSalary / salaryCount);
      const currency = salaries[0]?.currency || 'USD';
      avgSalary = { min: avgMin, max: avgMax, currency };
    }

    // Get top locations - prioritize Bangladesh first, then others
    const allLocations = Array.from(locationMap.values())
      .map(locData => ({
        city: locData.city,
        state: locData.state,
        country: locData.country || locData.state,
        count: locData.count
      }));

    // Separate Bangladesh locations from others
    // Check country field first, then city names
    const bangladeshLocations = allLocations.filter(loc => {
      const country = (loc.country || '').toLowerCase();
      const city = (loc.city || '').toLowerCase();
      const state = (loc.state || '').toLowerCase();
      
      return country.includes('bangladesh') || 
             country.includes('bd') ||
             city.includes('dhaka') ||
             city.includes('chittagong') ||
             city.includes('sylhet') ||
             city.includes('rajshahi') ||
             city.includes('khulna') ||
             city.includes('barisal') ||
             city.includes('comilla') ||
             state.includes('bangladesh');
    });
    
    const otherLocations = allLocations.filter(loc => 
      !bangladeshLocations.some(bdLoc => 
        bdLoc.city === loc.city && bdLoc.state === loc.state
      )
    );

    // Sort each group by count (highest first), then combine: Bangladesh first, then others
    const sortedBangladesh = bangladeshLocations
      .sort((a, b) => b.count - a.count);
    
    const sortedOthers = otherLocations
      .sort((a, b) => b.count - a.count);

    // Combine: Bangladesh locations first (up to 8), then fill remaining slots with others
    // Prioritize showing more Bangladesh locations
    const maxLocations = 10; // Show more locations to prioritize Bangladesh
    const topLocations = [
      ...sortedBangladesh.slice(0, 8), // Show up to 8 Bangladesh locations
      ...sortedOthers.slice(0, Math.max(0, maxLocations - sortedBangladesh.length))
    ].slice(0, maxLocations)
    .map(loc => ({
      city: loc.city,
      state: loc.state || loc.country || '',
      country: loc.country || (loc.state?.toLowerCase().includes('bangladesh') || loc.state?.toLowerCase().includes('bd') ? 'Bangladesh' : ''),
      count: loc.count,
      isBangladesh: bangladeshLocations.some(bdLoc => bdLoc.city === loc.city && bdLoc.state === loc.state)
    }));

    // Get top companies - prioritize Bangladeshi companies
    const companyData = Array.from(companyMap.entries())
      .map(([name, count]) => ({ 
        name, 
        count,
        locations: companyLocationsMap.get(name) || new Set()
      }));
    
    // Separate Bangladeshi companies (companies with jobs in Bangladesh locations)
    const bangladeshCompanies: Array<{ name: string; count: number; isBangladesh: boolean }> = [];
    const otherCompanies: Array<{ name: string; count: number; isBangladesh: boolean }> = [];
    
    // Check each company - if it has jobs in Bangladesh locations, mark it as Bangladeshi
    companyData.forEach(company => {
      let isBangladesh = false;
      
      // Check if company has jobs in any Bangladesh location
      if (company.locations.size > 0) {
        for (const locationKey of company.locations) {
          const locationLower = locationKey.toLowerCase();
          if (locationLower.includes('bangladesh') || 
              locationLower.includes('dhaka') ||
              locationLower.includes('chittagong') ||
              locationLower.includes('sylhet') ||
              locationLower.includes('rajshahi') ||
              locationLower.includes('khulna') ||
              locationLower.includes('barisal') ||
              locationLower.includes('comilla')) {
            isBangladesh = true;
            break;
          }
        }
      }
      
      // Also check company name for Bangladesh indicators
      const companyNameLower = company.name.toLowerCase();
      if (companyNameLower.includes('bangladesh') || 
          companyNameLower.includes('bd ') ||
          companyNameLower.includes(' dhaka') ||
          companyNameLower.includes('chittagong')) {
        isBangladesh = true;
      }
      
      const companyWithFlag = { name: company.name, count: company.count, isBangladesh };
      
      if (isBangladesh) {
        bangladeshCompanies.push(companyWithFlag);
      } else {
        otherCompanies.push(companyWithFlag);
      }
    });
    
    // Sort by count and combine: Bangladesh companies first, then others
    const sortedCompanies = [
      ...bangladeshCompanies.sort((a, b) => b.count - a.count),
      ...otherCompanies.sort((a, b) => b.count - a.count)
    ].slice(0, 10); // Show top 10 companies
    
    const topCompanies = sortedCompanies;

    return {
      jobCount: totalJobs,
      avgSalary,
      remoteRatio: {
        remote: remoteCount,
        onSite: onSiteCount,
      },
      topLocations,
      topCompanies,
      cached: false,
    };
  } catch (error: any) {
    console.error('========== JSearch API Error ==========');
    console.error('Error fetching job market data from JSearch API:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      code: error.code,
      url: JSEARCH_API_BASE_URL,
      headers: {
        'X-API-Key': JSEARCH_API_KEY ? `${JSEARCH_API_KEY.substring(0, 8)}...` : 'NOT SET'
      }
    });
    console.error('Full error response:', JSON.stringify(error.response?.data, null, 2));
    console.error('=====================================');
    
    // Handle specific API errors
    if (error.response?.status === 429) {
      throw new Error('API rate limit exceeded. Please try again later.');
    }
    if (error.response?.status === 401 || error.response?.status === 403) {
      throw new Error('Invalid API key or unauthorized access. Please check JSEARCH_API_KEY in .env file.');
    }
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      throw new Error('Request timeout. The job market API is taking longer than expected. Please try again in a moment.');
    }
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      throw new Error('Unable to connect to job market API. Please check your internet connection and try again.');
    }
    if (error.response?.data) {
      // Include API error message if available
      const apiError = error.response.data?.message || error.response.data?.error || JSON.stringify(error.response.data);
      throw new Error(`JSearch API error: ${apiError}`);
    }
    
    throw new Error(`Failed to fetch job market data: ${error.message || 'Unknown error'}`);
  }
}

/**
 * Get job market data for a skill (with caching and retry logic)
 * @param skillName - The skill name to search for
 * @param forceRefresh - If true, bypass cache and fetch fresh data
 * @returns Job market data
 */
export async function getJobMarketData(
  skillName: string,
  forceRefresh: boolean = false
): Promise<JobMarketData> {
  const normalizedName = normalizeSkillName(skillName);
  
  console.log(`[getJobMarketData] Request for skill: "${skillName}" (normalized: "${normalizedName}"), forceRefresh: ${forceRefresh}`);

  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cachedEntry = cache.get(normalizedName);
    if (cachedEntry && isCacheValid(cachedEntry)) {
      console.log(`[getJobMarketData] Returning cached data for skill: "${skillName}"`);
      // Return cached data with cache info
      const cacheExpiresAt = new Date(cachedEntry.timestamp + CACHE_TTL_MS).toISOString();
      return {
        ...cachedEntry.data,
        cached: true,
        cacheExpiresAt,
      };
    } else if (cachedEntry) {
      console.log(`[getJobMarketData] Cache expired for skill: "${skillName}", fetching fresh data`);
    } else {
      console.log(`[getJobMarketData] No cache found for skill: "${skillName}", fetching from API`);
    }
  } else {
    console.log(`[getJobMarketData] Force refresh requested for skill: "${skillName}"`);
  }

  // Fetch from API with retry logic for timeout errors
  const maxRetries = 2;
  let lastError: Error | null = null;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
  const data = await fetchFromAPI(skillName);
      
      console.log(`[getJobMarketData] API returned data for skill: "${skillName}" - Job count: ${data.jobCount}, Locations: ${data.topLocations.length}, Companies: ${data.topCompanies.length}`);

  // Store in cache
  const cacheExpiresAt = new Date(Date.now() + CACHE_TTL_MS).toISOString();
  cache.set(normalizedName, {
    data: { ...data, cached: false },
    timestamp: Date.now(),
  });
      
      console.log(`[getJobMarketData] Cached data for skill: "${skillName}" (normalized: "${normalizedName}")`);

  return {
    ...data,
    cached: false,
    cacheExpiresAt,
  };
    } catch (error: any) {
      lastError = error;
      const isTimeout = error.code === 'ECONNABORTED' || 
                       error.message?.includes('timeout') || 
                       error.message?.includes('Request timeout');
      
      if (isTimeout && attempt < maxRetries) {
        const waitTime = attempt * 2000; // 2s, 4s
        console.log(`[getJobMarketData] Timeout on attempt ${attempt}/${maxRetries} for skill "${skillName}". Retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      
      // If not a timeout or last attempt, throw the error
      throw error;
    }
  }
  
  // If we get here, all retries failed
  throw lastError || new Error('Failed to fetch job market data after retries');
}

/**
 * Clean up expired cache entries (optional periodic cleanup)
 */
export function cleanupExpiredCache(): void {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (!isCacheValid(entry)) {
      cache.delete(key);
    }
  }
}

// Optional: Run cleanup every hour
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupExpiredCache, 60 * 60 * 1000); // Every hour
}

