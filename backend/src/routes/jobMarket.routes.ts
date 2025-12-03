import express, { Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth.middleware';
import { getJobMarketData } from '../services/jobMarket.service';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticate);

/**
 * GET /api/job-market/:skillName
 * Get job market data for a specific skill
 * Query params:
 *   - forceRefresh (optional): If true, bypass cache and fetch fresh data
 */
router.get('/:skillName', async (req: AuthRequest, res: Response) => {
  try {
    // Decode the skill name from URL (frontend uses encodeURIComponent)
    const skillName = decodeURIComponent(req.params.skillName);
    const forceRefresh = req.query.forceRefresh === 'true';

    console.log(`[jobMarket.routes] Received request for skill: "${skillName}" (decoded from: "${req.params.skillName}")`);

    if (!skillName || skillName.trim() === '') {
      return res.status(400).json({ error: 'Skill name is required' });
    }

    const jobMarketData = await getJobMarketData(skillName, forceRefresh);

    res.json(jobMarketData);
  } catch (error: any) {
    console.error('Error fetching job market data:', error);
    console.error('Error stack:', error.stack);
    
    // Handle specific error types
    if (error.message?.includes('rate limit')) {
      return res.status(429).json({ 
        error: 'API rate limit exceeded',
        message: error.message 
      });
    }
    
    if (error.message?.includes('JSEARCH_API_KEY is not configured')) {
      return res.status(500).json({ 
        error: 'API configuration error',
        message: 'JSEARCH_API_KEY is not set in environment variables. Please add it to your .env file and restart the server.'
      });
    }
    
    if (error.message?.includes('API key') || error.message?.includes('unauthorized') || error.message?.includes('Invalid API key')) {
      return res.status(500).json({ 
        error: 'API configuration error',
        message: error.message || 'Invalid API key. Please check your JSEARCH_API_KEY in .env file.'
      });
    }

    res.status(500).json({ 
      error: 'Failed to fetch job market data',
      message: error.message || 'An unexpected error occurred'
    });
  }
});

export default router;

