import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import axios from 'axios';

const prisma = new PrismaClient();

// Generate mind map with AI
export const generateMindMap = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { topic, description, type = 'general', context } = req.body;

    if (!topic || topic.trim() === '') {
      return res.status(400).json({ error: 'Topic is required' });
    }

    // Fetch user context for personalization
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        educationLevel: true,
        major: true,
        year: true,
        unstructuredContext: true,
      },
    });

    const userSkills = await prisma.skill.findMany({
      where: { userId },
      select: {
        name: true,
        level: true,
        category: true,
      },
      take: 10,
    });

    const taskPatterns = await prisma.userTaskPattern.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    // Detect user's desired level from input
    const inputText = `${description || ''} ${context || ''}`.toLowerCase();
    let desiredLevel: 'beginner' | 'intermediate' | 'advanced' | 'full' = 'full';
    let nodeCount = 8; // Default for full roadmap

    if (
      inputText.includes('beginner') ||
      inputText.includes('basic') ||
      inputText.includes('fundamental') ||
      inputText.includes('starting') ||
      inputText.includes('new to') ||
      inputText.includes('just basics') ||
      inputText.includes('only basics')
    ) {
      desiredLevel = 'beginner';
      nodeCount = 4; // Beginner only: 3-4 foundation + 1 project
    } else if (
      inputText.includes('intermediate') &&
      !inputText.includes('advanced') &&
      !inputText.includes('expert')
    ) {
      desiredLevel = 'intermediate';
      nodeCount = 6; // Beginner + Intermediate: 2-3 foundation + 3-4 core + 1 project
    } else if (
      inputText.includes('advanced') ||
      inputText.includes('expert') ||
      inputText.includes('master')
    ) {
      desiredLevel = 'advanced';
      nodeCount = 10; // Full roadmap: 2-3 foundation + 3-4 core + 2-3 advanced + 1-2 projects
    }

    // Calculate average task completion rate for realistic time estimates
    const avgCompletionRate = taskPatterns.length > 0
      ? taskPatterns.reduce((sum, p) => sum + (p.completionRate || 1), 0) / taskPatterns.length
      : 1;

    // Build personalized AI prompt
    const userContext = `
USER CONTEXT:
${user?.educationLevel ? `- Education Level: ${user.educationLevel}` : ''}
${user?.major ? `- Major/Field: ${user.major}` : ''}
${user?.year ? `- Year: ${user.year}` : ''}
${userSkills.length > 0 ? `- Existing Skills: ${userSkills.map(s => `${s.name} (${s.level})`).join(', ')}` : ''}
${user?.unstructuredContext ? `- Learning Preferences: ${user.unstructuredContext}` : ''}
${taskPatterns.length > 0 ? `- Average Task Completion Rate: ${(avgCompletionRate * 100).toFixed(0)}%` : ''}
`;

    const prompt = `You are an expert learning path designer specializing in creating professional, industry-standard learning roadmaps. Create a DIGESTIBLE and ACTIONABLE mind map roadmap for learning "${topic}".

${userContext}

USER'S REQUEST:
${description ? `Goal: ${description}` : ''}
${context ? `Additional Context: ${context}` : ''}
Type: ${type}
Desired Level: ${desiredLevel === 'beginner' ? 'BEGINNER ONLY - Generate only foundational basics' : desiredLevel === 'intermediate' ? 'BEGINNER TO INTERMEDIATE - No advanced topics' : 'FULL ROADMAP - Beginner to Advanced'}

CRITICAL REQUIREMENTS:
1. Create a PROFESSIONAL, industry-standard learning pathway
2. Generate EXACTLY ${nodeCount} nodes (strict limit - not more, not less)
3. Follow sequential, logical progression
4. Include realistic time estimates based on user's completion patterns (average completion rate: ${(avgCompletionRate * 100).toFixed(0)}%)
5. ${desiredLevel === 'beginner' ? 'ONLY include beginner/fundamental content - NO intermediate or advanced topics' : desiredLevel === 'intermediate' ? 'Include beginner and intermediate content - NO advanced topics' : 'Include all levels from beginner to advanced'}
6. Personalize based on user's existing skills - don't repeat what they already know
7. Focus on actionable, sequential learning steps with applied learning and project-based progress

LEARNING RESOURCE QUALITY RULES:
- For course nodes and learning resources, use ONLY top-tier, reputable sources
- INTELLIGENT RESOURCE SELECTION: You must intelligently detect the skill category/niche from the topic/description, then select appropriate top-tier resources based on that specific niche
- ALWAYS INCLUDE (for all niches): Top-rated universities' free courses/resources (MIT OpenCourseWare, Stanford Online, Harvard Extension School free courses, Yale Open Courses, Coursera free options from top universities, edX free courses from top universities, Khan Academy, and other leading universities' free educational resources)
- CATEGORY-SPECIFIC RESOURCES (select based on detected niche):
  - Technical/Programming: FreeCodeCamp, MDN, W3Schools, Coursera, edX, Udemy (high-rated 4.5+), official documentation, top YouTube channels (freeCodeCamp.org, Traversy Media, The Net Ninja, Programming with Mosh, Web Dev Simplified, Fireship, Academind, Coding Addict, JavaScript Mastery, Code with Harry, Apna College, etc.). For Bangladeshi learners: Ostad, Programming Hero, top-rated Bangladeshi programming/tech YouTube channels (e.g., Anisul Islam, Learn with Sumit, etc.)
  - Languages: Duolingo, Babbel, Rosetta Stone, Busuu, Memrise, iTalki, language exchange platforms, official language institutes, top-rated language learning YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi language learning YouTube channels
  - Cooking/Culinary: Top cooking schools (Le Cordon Bleu, CIA), reputable chefs' platforms, Serious Eats, Food Network, BBC Good Food, Bon Appétit, AllRecipes (verified), top cooking YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi cooking YouTube channels
  - Martial Arts: Official organizations (WKF, IBJJF), certified instructor platforms, reputable dojos, official style associations, top martial arts YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi martial arts YouTube channels
  - Music: Berklee Online, Juilliard resources, Fender Play, Yousician, top music teachers' platforms, top music education YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi music education YouTube channels
  - Arts/Creative: Top art schools' free resources, Skillshare (high-rated), Domestika, official artist platforms, top art YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi art/creative YouTube channels
  - Business/Finance: Harvard Business Review, Coursera business courses, top business schools' free materials, reputable financial education platforms. For Bangladeshi learners: Top-rated Bangladeshi business/finance YouTube channels
  - Health/Fitness: Certified trainer platforms, reputable fitness organizations (ACE, NASM), Mayo Clinic, WebMD (verified), top fitness YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi health/fitness YouTube channels
  - Culture/History: Museums' online resources (Smithsonian, British Museum), academic institutions, verified cultural organizations. For Bangladeshi learners: Top-rated Bangladeshi culture/history YouTube channels
  - General/Other: Top global resources, well-established professional training providers, high-rated books/courses. For Bangladeshi learners: Top-rated Bangladeshi YouTube channels in that specific niche
- Never include low-quality, unverified, or random sources

MILESTONE VALIDATION RULES:
- Every milestone node must be VALIDATED:
  - Be practical and realistic (not vague or theoretical)
  - Produce a measurable outcome (user can demonstrate completion)
  - Contribute directly to actual skill mastery (not just reading or watching)
  - Include checkpoints that prove the user can APPLY the skill, not just read about it
  - Avoid fluff, motivational padding, or vague progression
  - Mirror how a strong curriculum or professional training program works
  - Example: "Build a working calculator app" (not "Learn about calculators")

CRITICAL STRUCTURE RULES:
1. ALL nodes MUST be connected in hierarchy (no orphaned nodes)
2. Maximum ${nodeCount} nodes total (strict limit - count includes center node)
3. Every node MUST have category/phase metadata for color-coding:
   - Use "category": "Foundation" or "phase": "fundamental" for beginner content
   - Use "category": "Core" or "phase": "intermediate" for intermediate content
   - Use "category": "Advanced" or "phase": "advanced" for advanced content
   - Use "category": "Project" or "phase": "project" for project nodes
4. Structure: Center → Phases (2-6) → Sub-nodes (2+ per phase allowed)
5. No random positions - follow exact positioning rules below
6. Every sub-node MUST be connected to a phase node
7. Every phase node MUST be connected to center node

ROADMAP STRUCTURE (${desiredLevel === 'beginner' ? 'BEGINNER ONLY' : desiredLevel === 'intermediate' ? 'BEGINNER + INTERMEDIATE' : 'FULL ROADMAP'}):

${desiredLevel === 'beginner' ? `
BEGINNER ROADMAP (4-5 nodes total):
1. CENTER NODE (id: "center"): Main topic
2. FOUNDATION PHASE (2-3 nodes): Essential basics only
   - Core concepts every beginner must know
   - Fundamental skills to start
3. BASIC PROJECT (1 node): Simple practical application
` : desiredLevel === 'intermediate' ? `
BEGINNER TO INTERMEDIATE ROADMAP (6-8 nodes total):
1. CENTER NODE (id: "center"): Main topic
2. FOUNDATION PHASE (2-3 nodes): Essential basics
3. CORE PHASE (3-4 nodes): Intermediate concepts and skills
4. BASIC PROJECT (1 node): Practical application
` : `
FULL ROADMAP (8-12 nodes total):
1. CENTER NODE (id: "center"): Main topic
2. FOUNDATION PHASE (2-3 nodes): Essential basics
3. CORE PHASE (3-4 nodes): Intermediate concepts
4. ADVANCED PHASE (2-3 nodes): Advanced topics and optimization
5. PROJECTS (1-2 nodes): Real-world applications
`}

NODE POSITIONING RULES (CLEAN LEFT-RIGHT LAYOUT):
- Canvas size: 1400x900 pixels
- Center node at: x:700, y:450 (canvas center)
- Main phase nodes (connected to center) positioned on LEFT and RIGHT sides:
  - LEFT side: x:300, y: vertically stacked (250px apart, centered around y:450)
  - RIGHT side: x:1100, y: vertically stacked (250px apart, centered around y:450)
  - Split phases evenly: even indices go LEFT, odd indices go RIGHT
  - If more than 6 phases, distribute in circle around center (radius 350px)
- Sub-nodes (connected to phases) positioned directly under their parent:
  - Evenly spaced horizontally (250px apart for better visibility)
  - 200px vertical spacing below parent
  - Center sub-nodes horizontally under their parent phase
  - Each phase can have 2+ sub-nodes (flexible count)
- Structure: Center → Left/Right Phases → Sub-nodes (clean, organized, not cluttered)
- NO overlapping nodes - ensure minimum 20px padding between all nodes

NODE FORMAT (MUST include category/phase for color-coding):
- Center: {"id": "center", "type": "skill", "position": {"x": 700, "y": 450}, "data": {"label": "${topic}", "category": "Main Topic", "level": "${desiredLevel}", "progress": 0}}
- Phase nodes: {"id": "phase-X", "type": "skill", "position": {...}, "data": {"label": "Phase Name", "category": "Foundation|Core|Advanced|Project", "phase": "fundamental|intermediate|advanced|project", "level": "...", "progress": 0}}
- Topic nodes: {"id": "topic-X", "type": "topic", "position": {...}, "data": {"label": "Topic Name", "description": "What to learn", "category": "Foundation|Core|Advanced|Project", "phase": "fundamental|intermediate|advanced|project"}}
- Milestone nodes: {"id": "milestone-X", "type": "milestone", "position": {...}, "data": {"label": "Milestone", "status": "pending", "estimatedHours": ${Math.round(10 / avgCompletionRate)}, "category": "Project", "phase": "project"}}
- Course nodes: {"id": "course-X", "type": "course", "position": {...}, "data": {"label": "Course Name", "courseCode": "101", "credits": 3, "progress": 0, "category": "Foundation|Core|Advanced", "phase": "fundamental|intermediate|advanced"}}

EDGES: Connect nodes in logical flow. Format:
{"id": "e-[source]-[target]", "source": "[source-id]", "target": "[target-id]", "type": "straight", "animated": false, "style": {"stroke": "#4b5563", "strokeWidth": 1.5}}
- Use STRAIGHT lines (not smoothstep) - Cacoo-style clean design
- Connect center to ALL phase nodes (required)
- Connect phases to their sub-nodes (required - no orphaned nodes)
- Connect milestones to relevant phases
- Create clear learning progression
- CRITICAL: Every node except center MUST have exactly one incoming edge (no disconnected nodes)
- All edges should be thin (1.5px) dark gray (#4b5563) straight lines

Return a valid JSON object:
{
  "title": "${topic} Learning Roadmap",
  "description": "${desiredLevel === 'beginner' ? 'Beginner-friendly learning path' : desiredLevel === 'intermediate' ? 'Beginner to Intermediate learning path' : 'Complete learning path'} for ${topic}",
  "nodes": [...],
  "edges": [...]
}

IMPORTANT: Generate EXACTLY ${nodeCount} nodes (not more, not less). Make it digestible and professional.

CRITICAL: Return ONLY pure JSON. No markdown, no \`\`\`, no explanation.`;

    // Call Python AI service using axios (consistent with other controllers)
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    const response = await axios.post(`${aiServiceUrl}/chat`, {
      message: prompt,
      user_id: userId,
      context_type: 'mindmap_generation',
    }, {
      timeout: 120000, // 2 minutes timeout for complex generation
      headers: {
        'Content-Type': 'application/json',
      }
    });

    const aiResponse: any = response.data;
    let mindMapData;

    try {
      // Extract JSON from AI response
      const jsonMatch = aiResponse.response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        mindMapData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON found in AI response');
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Fallback: create a basic mind map structure
      mindMapData = {
        title: topic,
        description: description || `Mind map for ${topic}`,
        nodes: [
          {
            id: 'central-1',
            type: 'topic',
            position: { x: 400, y: 300 },
            data: {
              label: topic,
              description: description || `Central concept: ${topic}`,
            },
          },
        ],
        edges: [],
      };
    }

    res.json(mindMapData);
  } catch (error) {
    console.error('Error generating mind map:', error);
    res.status(500).json({ 
      error: 'Failed to generate mind map',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// Generate mind map from skill
export const generateMindMapFromSkill = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { skillId } = req.params;

    // Get skill with milestones and resources
    const skill = await prisma.skill.findUnique({
      where: { id: skillId, userId },
      include: {
        milestones: true,
        learningResources: true,
      },
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Build prompt
    const prompt = `Generate a mind map for the following skill development plan:

Skill: ${skill.name}
Category: ${skill.category || 'General'}
Level: ${skill.level || 'Beginner'}
Description: ${skill.description || 'No description'}
Goal: ${skill.goalStatement || 'No specific goal'}
Duration: ${skill.durationMonths || 0} months

Milestones (${skill.milestones.length}):
${skill.milestones.map((m: any, i: number) => `${i + 1}. ${m.name} (${m.estimatedHours || 0}h, Status: ${m.status})`).join('\n')}

Learning Resources (${skill.learningResources.length}):
${skill.learningResources.map((r: any, i: number) => `${i + 1}. ${r.title} (${r.type})`).join('\n')}

CRITICAL REQUIREMENTS:
1. Create a visual mind map showing:
   - Central node: The skill name
   - Major branches: Key learning areas or phases
   - Milestone nodes: Each milestone as a node with connections
   - Resource nodes: Important learning resources
   - Subtopics: Key concepts and skills to master

2. LEARNING RESOURCE QUALITY RULES:
   - When referencing learning resources, ensure they are from top-tier, reputable sources
   - INTELLIGENT RESOURCE SELECTION: You must intelligently detect the skill category/niche from the skill information, then select appropriate top-tier resources based on that specific niche
   - ALWAYS INCLUDE (for all niches): Top-rated universities' free courses/resources (MIT OpenCourseWare, Stanford Online, Harvard Extension School free courses, Yale Open Courses, Coursera free options from top universities, edX free courses from top universities, Khan Academy, and other leading universities' free educational resources)
   - CATEGORY-SPECIFIC RESOURCES (select based on detected niche):
     - Technical/Programming: FreeCodeCamp, MDN, W3Schools, Coursera, edX, Udemy (high-rated 4.5+), official documentation, top YouTube channels (freeCodeCamp.org, Traversy Media, The Net Ninja, Programming with Mosh, Web Dev Simplified, Fireship, Academind, Coding Addict, JavaScript Mastery, Code with Harry, Apna College, etc.). For Bangladeshi learners: Ostad, Programming Hero, top-rated Bangladeshi programming/tech YouTube channels (e.g., Anisul Islam, Learn with Sumit, etc.)
     - Languages: Duolingo, Babbel, Rosetta Stone, Busuu, Memrise, iTalki, language exchange platforms, official language institutes, top-rated language learning YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi language learning YouTube channels
     - Cooking/Culinary: Top cooking schools (Le Cordon Bleu, CIA), reputable chefs' platforms, Serious Eats, Food Network, BBC Good Food, Bon Appétit, AllRecipes (verified), top cooking YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi cooking YouTube channels
     - Martial Arts: Official organizations (WKF, IBJJF), certified instructor platforms, reputable dojos, official style associations, top martial arts YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi martial arts YouTube channels
     - Music: Berklee Online, Juilliard resources, Fender Play, Yousician, top music teachers' platforms, top music education YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi music education YouTube channels
     - Arts/Creative: Top art schools' free resources, Skillshare (high-rated), Domestika, official artist platforms, top art YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi art/creative YouTube channels
     - Business/Finance: Harvard Business Review, Coursera business courses, top business schools' free materials, reputable financial education platforms. For Bangladeshi learners: Top-rated Bangladeshi business/finance YouTube channels
     - Health/Fitness: Certified trainer platforms, reputable fitness organizations (ACE, NASM), Mayo Clinic, WebMD (verified), top fitness YouTube channels. For Bangladeshi learners: Top-rated Bangladeshi health/fitness YouTube channels
     - Culture/History: Museums' online resources (Smithsonian, British Museum), academic institutions, verified cultural organizations. For Bangladeshi learners: Top-rated Bangladeshi culture/history YouTube channels
     - General/Other: Top global resources, well-established professional training providers, high-rated books/courses. For Bangladeshi learners: Top-rated Bangladeshi YouTube channels in that specific niche
   - Never include low-quality, unverified, or random sources

3. MILESTONE VALIDATION RULES:
   - Every milestone node must represent a VALIDATED milestone:
     - Be practical and realistic (not vague or theoretical)
     - Produce a measurable outcome (user can demonstrate completion)
     - Contribute directly to actual skill mastery (not just reading or watching)
     - Include checkpoints that prove the user can APPLY the skill, not just read about it
     - Avoid fluff, motivational padding, or vague progression
     - Mirror how a strong curriculum or professional training program works

4. Focus on applied learning and project-based progress in the mind map structure

Use the same JSON format as before with nodes and edges. Make it comprehensive and visually organized.`;

    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    const response = await axios.post(`${aiServiceUrl}/chat`, {
      message: prompt,
      user_id: userId,
      context_type: 'skill_mindmap',
    }, {
      timeout: 60000, // 60 seconds timeout
      headers: {
        'Content-Type': 'application/json',
      }
    });

    const aiResponse: any = response.data;
    let mindMapData;

    try {
      const jsonMatch = aiResponse.response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        mindMapData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No valid JSON found in AI response');
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      // Create basic structure from skill data
      const nodes = [
        {
          id: 'skill-central',
          type: 'skill',
          position: { x: 400, y: 300 },
          data: {
            label: skill.name,
            category: skill.category,
            level: skill.level,
            progress: 0,
          },
        },
        ...skill.milestones.map((m: any, i: number) => ({
          id: `milestone-${m.id}`,
          type: 'milestone',
          position: { x: 200 + (i * 150), y: 150 },
          data: {
            label: m.name,
            status: m.status,
            estimatedHours: m.estimatedHours,
          },
        })),
      ];

      const edges = skill.milestones.map((m: any) => ({
        id: `edge-skill-${m.id}`,
        source: 'skill-central',
        target: `milestone-${m.id}`,
        type: 'straight',
        animated: true,
      }));

      mindMapData = {
        title: `${skill.name} Learning Path`,
        description: skill.description || `Mind map for ${skill.name}`,
        nodes,
        edges,
      };
    }

    res.json(mindMapData);
  } catch (error) {
    console.error('Error generating mind map from skill:', error);
    res.status(500).json({ 
      error: 'Failed to generate mind map from skill',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};
