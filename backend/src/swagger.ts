export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Momentum API',
    version: '1.0.0',
    description:
      'REST API for the Momentum student productivity assistant. This Swagger UI is for manual testing and exploration. Most endpoints require authentication via Bearer token.',
  },
  servers: [
    {
      url: '/api',
      description: 'API base path',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT token obtained from /auth/login endpoint',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Error message' },
          message: { type: 'string', example: 'Detailed error message' },
          statusCode: { type: 'number', example: 400 },
        },
      },
      HealthResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'OK' },
          message: { type: 'string', example: 'Server is running' },
        },
      },
      // Auth Schemas
      RegisterRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'student@example.com' },
          password: { type: 'string', minLength: 6, example: 'password123' },
          firstName: { type: 'string', example: 'John' },
          lastName: { type: 'string', example: 'Doe' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'student@example.com' },
          password: { type: 'string', example: 'password123' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
          user: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              email: { type: 'string', example: 'student@example.com' },
              firstName: { type: 'string', example: 'John' },
              lastName: { type: 'string', example: 'Doe' },
            },
          },
        },
      },
      // Task Schemas
      Task: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
          title: { type: 'string', example: 'Complete Math Assignment' },
          description: { type: 'string', example: 'Finish chapter 5 exercises' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
          status: { type: 'string', enum: ['pending', 'in_progress', 'completed'], example: 'pending' },
          dueDate: { type: 'string', format: 'date-time', example: '2024-12-15T23:59:59Z' },
          type: { type: 'string', example: 'academic' },
          estimatedMinutes: { type: 'number', example: 120 },
          progressPercentage: { type: 'number', example: 50 },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TaskCreate: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', example: 'Complete Math Assignment' },
          description: { type: 'string', example: 'Finish chapter 5 exercises' },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
          status: { type: 'string', enum: ['pending', 'in_progress', 'completed'], example: 'pending' },
          dueDate: { type: 'string', format: 'date-time', example: '2024-12-15T23:59:59Z' },
          type: { type: 'string', example: 'academic' },
          estimatedMinutes: { type: 'number', example: 120 },
        },
      },
      // Skill Schemas
      Skill: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string', example: 'React Development' },
          category: { type: 'string', example: 'programming' },
          level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'], example: 'beginner' },
          description: { type: 'string', example: 'Learn React framework' },
          gradient: { type: 'string', example: 'from-blue-500 to-purple-500' },
          progress: { type: 'number', example: 30 },
          milestones: { type: 'array', items: { $ref: '#/components/schemas/Milestone' } },
        },
      },
      SkillCreate: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'React Development' },
          category: { type: 'string', example: 'programming' },
          level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'], example: 'beginner' },
          description: { type: 'string', example: 'Learn React framework' },
          gradient: { type: 'string', example: 'from-blue-500 to-purple-500' },
          durationMonths: { type: 'number', example: 3 },
          estimatedHours: { type: 'number', example: 120 },
        },
      },
      Milestone: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string', example: 'Learn React Basics' },
          description: { type: 'string', example: 'Complete React fundamentals course' },
          completed: { type: 'boolean', example: false },
          order: { type: 'number', example: 1 },
        },
      },
      // Course Schemas
      Course: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          courseName: { type: 'string', example: 'Data Structures and Algorithms' },
          courseCode: { type: 'string', example: 'CSE-201' },
          description: { type: 'string', example: 'Introduction to data structures' },
          credits: { type: 'number', example: 3 },
          semester: { type: 'string', example: 'Fall 2024' },
          year: { type: 'number', example: 2024 },
          status: { type: 'string', enum: ['ongoing', 'completed', 'dropped'], example: 'ongoing' },
          progress: { type: 'number', example: 65 },
        },
      },
      CourseCreate: {
        type: 'object',
        required: ['courseName'],
        properties: {
          courseName: { type: 'string', example: 'Data Structures and Algorithms' },
          courseCode: { type: 'string', example: 'CSE-201' },
          description: { type: 'string', example: 'Introduction to data structures' },
          credits: { type: 'number', example: 3 },
          semester: { type: 'string', example: 'Fall 2024' },
          year: { type: 'number', example: 2024 },
          status: { type: 'string', enum: ['ongoing', 'completed', 'dropped'], example: 'ongoing' },
        },
      },
      // Finance Schemas
      Finance: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          category: { type: 'string', example: 'food' },
          amount: { type: 'number', example: 500.50 },
          description: { type: 'string', example: 'Lunch at cafeteria' },
          date: { type: 'string', format: 'date-time' },
          type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
          paymentMethod: { type: 'string', example: 'cash' },
          recurring: { type: 'boolean', example: false },
        },
      },
      FinanceCreate: {
        type: 'object',
        required: ['category', 'amount', 'type'],
        properties: {
          category: { type: 'string', example: 'food' },
          amount: { type: 'number', example: 500.50 },
          description: { type: 'string', example: 'Lunch at cafeteria' },
          date: { type: 'string', format: 'date-time', example: '2024-12-02T12:00:00Z' },
          type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
          paymentMethod: { type: 'string', example: 'cash' },
          recurring: { type: 'boolean', example: false },
          frequency: { type: 'string', example: 'monthly' },
        },
      },
      // Journal Schemas
      Journal: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string', example: 'Today\'s Reflection' },
          content: { type: 'string', example: 'Today I learned about React hooks...' },
          mood: { type: 'string', example: 'happy' },
          date: { type: 'string', format: 'date-time' },
        },
      },
      JournalCreate: {
        type: 'object',
        required: ['title', 'content'],
        properties: {
          title: { type: 'string', example: 'Today\'s Reflection' },
          content: { type: 'string', example: 'Today I learned about React hooks...' },
          mood: { type: 'string', example: 'happy' },
          date: { type: 'string', format: 'date-time', example: '2024-12-02T12:00:00Z' },
        },
      },
      // Habit Schemas
      Habit: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string', example: 'Daily Exercise' },
          description: { type: 'string', example: '30 minutes of exercise' },
          frequency: { type: 'string', example: 'daily' },
          streak: { type: 'number', example: 5 },
          completed: { type: 'boolean', example: false },
        },
      },
      HabitCreate: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', example: 'Daily Exercise' },
          description: { type: 'string', example: '30 minutes of exercise' },
          frequency: { type: 'string', example: 'daily' },
        },
      },
      // Mind Map Schemas
      MindMap: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string', example: 'Learning Roadmap' },
          description: { type: 'string', example: 'My learning journey' },
          type: { type: 'string', enum: ['course', 'skill', 'general'], example: 'general' },
          nodes: { type: 'array', items: { type: 'object' } },
          edges: { type: 'array', items: { type: 'object' } },
        },
      },
      MindMapCreate: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', example: 'Learning Roadmap' },
          description: { type: 'string', example: 'My learning journey' },
          type: { type: 'string', enum: ['course', 'skill', 'general'], example: 'general' },
          folderId: { type: 'string', nullable: true },
          nodes: { type: 'array', items: { type: 'object' }, example: [] },
          edges: { type: 'array', items: { type: 'object' }, example: [] },
        },
      },
      // AI Chat Schemas
      ChatRequest: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', example: 'What should I study today?' },
          context: { type: 'object', example: {} },
        },
      },
      ChatResponse: {
        type: 'object',
        properties: {
          response: { type: 'string', example: 'Based on your schedule, I recommend...' },
          actions: { type: 'array', items: { type: 'object' } },
        },
      },
    },
    responses: {
      BadRequest: {
        description: 'Bad request',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              error: 'Validation error',
              message: 'Invalid input data',
              statusCode: 400,
            },
          },
        },
      },
      Unauthorized: {
        description: 'Unauthorized',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              error: 'Unauthorized',
              message: 'Invalid or missing authentication token',
              statusCode: 401,
            },
          },
        },
      },
      NotFound: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              error: 'Not found',
              message: 'The requested resource was not found',
              statusCode: 404,
            },
          },
        },
      },
      TooManyRequests: {
        description: 'Too many requests',
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/Error' },
            example: {
              error: 'Too many requests',
              message: 'Rate limit exceeded. Please try again later.',
              statusCode: 429,
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Utility'],
        summary: 'Health check',
        description: 'Returns basic information indicating that the API server is running.',
        responses: {
          200: {
            description: 'Server is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },
    // ==================== AUTH ENDPOINTS ====================
    '/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        description: 'Create a new user account. Returns JWT token and user info.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
              example: {
                email: 'student@example.com',
                password: 'password123',
                firstName: 'John',
                lastName: 'Doe',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          400: { $ref: '#/components/responses/BadRequest' },
          429: { $ref: '#/components/responses/TooManyRequests' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Login user',
        description: 'Authenticate user and receive JWT token.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
              example: {
                email: 'student@example.com',
                password: 'password123',
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthResponse' },
              },
            },
          },
          401: { description: 'Invalid credentials', schema: { $ref: '#/components/schemas/Error' } },
          429: { $ref: '#/components/responses/TooManyRequests' },
        },
      },
    },
    '/auth/profile': {
      get: {
        tags: ['Authentication'],
        summary: 'Get user profile',
        description: 'Get current authenticated user profile information.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'User profile',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    email: { type: 'string' },
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                    educationLevel: { type: 'string' },
                    institution: { type: 'string' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== TASK ENDPOINTS ====================
    '/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'Get all tasks',
        description: 'Retrieve all tasks for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of tasks',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Task' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a new task',
        description: 'Create a new task for the authenticated user.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TaskCreate' },
              example: {
                title: 'Complete Math Assignment',
                description: 'Finish chapter 5 exercises',
                priority: 'high',
                status: 'pending',
                dueDate: '2024-12-15T23:59:59Z',
                type: 'academic',
                estimatedMinutes: 120,
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Task created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Task' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/tasks/{id}': {
      put: {
        tags: ['Tasks'],
        summary: 'Update a task',
        description: 'Update an existing task by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Task ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TaskCreate' },
              example: {
                title: 'Complete Math Assignment',
                status: 'in_progress',
                progressPercentage: 50,
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Task updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Task' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        description: 'Delete a task by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Task ID',
          },
        ],
        responses: {
          200: { description: 'Task deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== SKILL ENDPOINTS ====================
    '/skills': {
      get: {
        tags: ['Skills'],
        summary: 'Get all skills',
        description: 'Retrieve all skills for the authenticated user with milestones and resources.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of skills',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Skill' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Skills'],
        summary: 'Create a new skill',
        description: 'Create a new skill for the authenticated user.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SkillCreate' },
              example: {
                name: 'React Development',
                category: 'programming',
                level: 'beginner',
                description: 'Learn React framework',
                gradient: 'from-blue-500 to-purple-500',
                durationMonths: 3,
                estimatedHours: 120,
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Skill created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Skill' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/skills/{id}': {
      get: {
        tags: ['Skills'],
        summary: 'Get skill by ID',
        description: 'Get a specific skill with all details including milestones and resources.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Skill ID',
          },
        ],
        responses: {
          200: {
            description: 'Skill details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Skill' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['Skills'],
        summary: 'Update a skill',
        description: 'Update an existing skill by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Skill ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SkillCreate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Skill updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Skill' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Skills'],
        summary: 'Delete a skill',
        description: 'Delete a skill by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Skill ID',
          },
        ],
        responses: {
          200: { description: 'Skill deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/skills/{skillId}/milestones': {
      get: {
        tags: ['Skills'],
        summary: 'Get skill milestones',
        description: 'Get all milestones for a specific skill.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'skillId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Skill ID',
          },
        ],
        responses: {
          200: {
            description: 'List of milestones',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Milestone' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Skills'],
        summary: 'Create a milestone',
        description: 'Create a new milestone for a skill.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'skillId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Skill ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Learn React Basics' },
                  description: { type: 'string', example: 'Complete React fundamentals course' },
                  order: { type: 'number', example: 1 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Milestone created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Milestone' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/skills/ai-generate': {
      post: {
        tags: ['Skills'],
        summary: 'AI Generate Skill',
        description: 'Generate a skill with milestones using AI.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'Machine Learning' },
                  description: { type: 'string', example: 'Learn ML fundamentals' },
                  level: { type: 'string', enum: ['beginner', 'intermediate', 'advanced'], example: 'beginner' },
                },
              },
              example: {
                name: 'Machine Learning',
                description: 'Learn ML fundamentals',
                level: 'beginner',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Skill generated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Skill' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== ACADEMIC/COURSE ENDPOINTS ====================
    '/academics': {
      get: {
        tags: ['Academics'],
        summary: 'Get all courses',
        description: 'Retrieve all courses for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of courses',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Course' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Academics'],
        summary: 'Create a new course',
        description: 'Create a new course for the authenticated user.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CourseCreate' },
              example: {
                courseName: 'Data Structures and Algorithms',
                courseCode: 'CSE-201',
                description: 'Introduction to data structures',
                credits: 3,
                semester: 'Fall 2024',
                year: 2024,
                status: 'ongoing',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Course created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Course' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/academics/{id}': {
      put: {
        tags: ['Academics'],
        summary: 'Update a course',
        description: 'Update an existing course by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Course ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CourseCreate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Course updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Course' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Academics'],
        summary: 'Delete a course',
        description: 'Delete a course by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Course ID',
          },
        ],
        responses: {
          200: { description: 'Course deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/academics/{courseId}/assignments': {
      get: {
        tags: ['Academics'],
        summary: 'Get course assignments',
        description: 'Get all assignments for a specific course.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'courseId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Course ID',
          },
        ],
        responses: {
          200: {
            description: 'List of assignments',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      title: { type: 'string', example: 'Assignment 1' },
                      description: { type: 'string' },
                      dueDate: { type: 'string', format: 'date-time' },
                      status: { type: 'string', example: 'pending' },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Academics'],
        summary: 'Create assignment',
        description: 'Create a new assignment for a course.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'courseId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Course ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Assignment 1' },
                  description: { type: 'string', example: 'Complete exercises 1-10' },
                  dueDate: { type: 'string', format: 'date-time', example: '2024-12-20T23:59:59Z' },
                  status: { type: 'string', example: 'pending' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Assignment created successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== FINANCE ENDPOINTS ====================
    '/finances': {
      get: {
        tags: ['Finance'],
        summary: 'Get all finance records',
        description: 'Retrieve all finance records for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of finance records',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Finance' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Finance'],
        summary: 'Create a finance record',
        description: 'Create a new income or expense record.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FinanceCreate' },
              example: {
                category: 'food',
                amount: 500.50,
                description: 'Lunch at cafeteria',
                date: '2024-12-02T12:00:00Z',
                type: 'expense',
                paymentMethod: 'cash',
                recurring: false,
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Finance record created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Finance' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/finances/{id}': {
      put: {
        tags: ['Finance'],
        summary: 'Update a finance record',
        description: 'Update an existing finance record by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Finance record ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/FinanceCreate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Finance record updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Finance' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Finance'],
        summary: 'Delete a finance record',
        description: 'Delete a finance record by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Finance record ID',
          },
        ],
        responses: {
          200: { description: 'Finance record deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/finances/summary/monthly': {
      get: {
        tags: ['Finance'],
        summary: 'Get monthly finance summary',
        description: 'Get monthly income and expense summary.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'month',
            in: 'query',
            schema: { type: 'integer', example: 12 },
            description: 'Month (1-12)',
          },
          {
            name: 'year',
            in: 'query',
            schema: { type: 'integer', example: 2024 },
            description: 'Year',
          },
        ],
        responses: {
          200: {
            description: 'Monthly summary',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    totalIncome: { type: 'number', example: 5000 },
                    totalExpense: { type: 'number', example: 3000 },
                    balance: { type: 'number', example: 2000 },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== JOURNAL ENDPOINTS ====================
    '/journals': {
      get: {
        tags: ['Journal'],
        summary: 'Get all journal entries',
        description: 'Retrieve all journal entries for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of journal entries',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Journal' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Journal'],
        summary: 'Create a journal entry',
        description: 'Create a new journal entry.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/JournalCreate' },
              example: {
                title: 'Today\'s Reflection',
                content: 'Today I learned about React hooks and state management...',
                mood: 'happy',
                date: '2024-12-02T12:00:00Z',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Journal entry created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Journal' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/journals/{id}': {
      get: {
        tags: ['Journal'],
        summary: 'Get journal entry by ID',
        description: 'Get a specific journal entry.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Journal entry ID',
          },
        ],
        responses: {
          200: {
            description: 'Journal entry',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Journal' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['Journal'],
        summary: 'Update a journal entry',
        description: 'Update an existing journal entry by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Journal entry ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/JournalCreate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Journal entry updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Journal' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Journal'],
        summary: 'Delete a journal entry',
        description: 'Delete a journal entry by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Journal entry ID',
          },
        ],
        responses: {
          200: { description: 'Journal entry deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== HABIT ENDPOINTS ====================
    '/habits': {
      get: {
        tags: ['Habits'],
        summary: 'Get all habits',
        description: 'Retrieve all habits for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of habits',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Habit' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Habits'],
        summary: 'Create a habit',
        description: 'Create a new habit.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/HabitCreate' },
              example: {
                name: 'Daily Exercise',
                description: '30 minutes of exercise',
                frequency: 'daily',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Habit created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Habit' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/habits/{id}': {
      get: {
        tags: ['Habits'],
        summary: 'Get habit by ID',
        description: 'Get a specific habit.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Habit ID',
          },
        ],
        responses: {
          200: {
            description: 'Habit details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Habit' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['Habits'],
        summary: 'Update a habit',
        description: 'Update an existing habit by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Habit ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/HabitCreate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Habit updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Habit' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      patch: {
        tags: ['Habits'],
        summary: 'Toggle habit completion',
        description: 'Toggle the completion status of a habit for today.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Habit ID',
          },
        ],
        responses: {
          200: {
            description: 'Habit toggled successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Habit' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Habits'],
        summary: 'Delete a habit',
        description: 'Delete a habit by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Habit ID',
          },
        ],
        responses: {
          200: { description: 'Habit deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== MIND MAP ENDPOINTS ====================
    '/mindmaps': {
      get: {
        tags: ['Mind Maps'],
        summary: 'Get all mind maps',
        description: 'Retrieve all mind maps for the authenticated user. Can filter by folderId and type.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'folderId',
            in: 'query',
            schema: { type: 'string' },
            description: 'Filter by folder ID (use "root" or "null" for uncategorized)',
          },
          {
            name: 'type',
            in: 'query',
            schema: { type: 'string', enum: ['course', 'skill', 'general'] },
            description: 'Filter by mind map type',
          },
        ],
        responses: {
          200: {
            description: 'List of mind maps',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/MindMap' },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Mind Maps'],
        summary: 'Create a mind map',
        description: 'Create a new mind map.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MindMapCreate' },
              example: {
                title: 'Learning Roadmap',
                description: 'My learning journey',
                type: 'general',
                folderId: null,
                nodes: [],
                edges: [],
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Mind map created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MindMap' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/mindmaps/{id}': {
      get: {
        tags: ['Mind Maps'],
        summary: 'Get mind map by ID',
        description: 'Get a specific mind map with all nodes and edges.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Mind map ID',
          },
        ],
        responses: {
          200: {
            description: 'Mind map details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MindMap' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['Mind Maps'],
        summary: 'Update a mind map',
        description: 'Update an existing mind map including nodes and edges.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Mind map ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/MindMapCreate' },
            },
          },
        },
        responses: {
          200: {
            description: 'Mind map updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MindMap' },
              },
            },
          },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Mind Maps'],
        summary: 'Delete a mind map',
        description: 'Delete a mind map by ID.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Mind map ID',
          },
        ],
        responses: {
          200: { description: 'Mind map deleted successfully' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/mindmaps/generate': {
      post: {
        tags: ['Mind Maps'],
        summary: 'AI Generate Mind Map',
        description: 'Generate a mind map using AI based on a topic.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['topic'],
                properties: {
                  topic: { type: 'string', example: 'Machine Learning Fundamentals' },
                  description: { type: 'string', example: 'Learn ML basics' },
                  type: { type: 'string', enum: ['course', 'skill', 'general'], example: 'skill' },
                  context: { type: 'string', example: 'I am a beginner' },
                },
              },
              example: {
                topic: 'Machine Learning Fundamentals',
                description: 'Learn ML basics',
                type: 'skill',
                context: 'I am a beginner',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Mind map generated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/MindMap' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/mindmaps/folders': {
      get: {
        tags: ['Mind Maps'],
        summary: 'Get all folders',
        description: 'Get all mind map folders for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of folders',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      name: { type: 'string', example: 'My Folders' },
                      description: { type: 'string' },
                      color: { type: 'string', example: '#3b82f6' },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Mind Maps'],
        summary: 'Create a folder',
        description: 'Create a new mind map folder.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: { type: 'string', example: 'My Folders' },
                  description: { type: 'string', example: 'Collection of learning maps' },
                  color: { type: 'string', example: '#3b82f6' },
                },
              },
              example: {
                name: 'My Folders',
                description: 'Collection of learning maps',
                color: '#3b82f6',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Folder created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    name: { type: 'string' },
                    description: { type: 'string' },
                    color: { type: 'string' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== AI ENDPOINTS ====================
    '/ai/chat': {
      post: {
        tags: ['AI'],
        summary: 'AI Chat',
        description: 'Chat with the AI assistant.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ChatRequest' },
              example: {
                message: 'What should I study today?',
                context: {},
              },
            },
          },
        },
        responses: {
          200: {
            description: 'AI response',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ChatResponse' },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/ai/context': {
      get: {
        tags: ['AI'],
        summary: 'Get AI context',
        description: 'Get the current AI context for the user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'AI context',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    context: { type: 'object' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['AI'],
        summary: 'Update AI context',
        description: 'Update the AI context for the user.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  context: { type: 'object' },
                },
              },
              example: {
                context: {
                  preferences: 'I prefer morning study sessions',
                  goals: 'Learn React and Node.js',
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Context updated successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    context: { type: 'object' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/ai/plan': {
      post: {
        tags: ['AI'],
        summary: 'Generate study plan',
        description: 'Generate an AI-powered study plan.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  goals: { type: 'array', items: { type: 'string' }, example: ['Learn React', 'Complete assignments'] },
                  timeframe: { type: 'string', example: '1 week' },
                },
              },
              example: {
                goals: ['Learn React', 'Complete assignments'],
                timeframe: '1 week',
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Study plan generated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    plan: { type: 'array', items: { type: 'object' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/ai/summary/daily': {
      post: {
        tags: ['AI'],
        summary: 'Generate daily summary',
        description: 'Generate an AI-powered daily summary of activities.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  date: { type: 'string', format: 'date', example: '2024-12-02' },
                },
              },
              example: {
                date: '2024-12-02',
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Daily summary generated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    summary: { type: 'string' },
                    insights: { type: 'array', items: { type: 'string' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== NOTIFICATION ENDPOINTS ====================
    '/notifications': {
      get: {
        tags: ['Notifications'],
        summary: 'Get all notifications',
        description: 'Get all notifications for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of notifications',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      title: { type: 'string', example: 'New task assigned' },
                      message: { type: 'string', example: 'You have a new task' },
                      read: { type: 'boolean', example: false },
                      createdAt: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/notifications/unread': {
      get: {
        tags: ['Notifications'],
        summary: 'Get unread notification count',
        description: 'Get the count of unread notifications.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Unread count',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    count: { type: 'number', example: 5 },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/notifications/{id}/read': {
      put: {
        tags: ['Notifications'],
        summary: 'Mark notification as read',
        description: 'Mark a notification as read.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Notification ID',
          },
        ],
        responses: {
          200: { description: 'Notification marked as read' },
          404: { $ref: '#/components/responses/NotFound' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== ANALYTICS ENDPOINTS ====================
    '/analytics': {
      get: {
        tags: ['Analytics'],
        summary: 'Get analytics data',
        description: 'Get comprehensive analytics data for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Analytics data',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    tasks: {
                      type: 'object',
                      properties: {
                        total: { type: 'number' },
                        completed: { type: 'number' },
                        pending: { type: 'number' },
                      },
                    },
                    skills: {
                      type: 'object',
                      properties: {
                        total: { type: 'number' },
                        inProgress: { type: 'number' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== SAVINGS ENDPOINTS ====================
    '/savings': {
      get: {
        tags: ['Savings'],
        summary: 'Get all savings goals',
        description: 'Get all savings goals for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of savings goals',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      name: { type: 'string', example: 'Emergency Fund' },
                      targetAmount: { type: 'number', example: 10000 },
                      currentAmount: { type: 'number', example: 5000 },
                      deadline: { type: 'string', format: 'date-time' },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Savings'],
        summary: 'Create a savings goal',
        description: 'Create a new savings goal.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'targetAmount'],
                properties: {
                  name: { type: 'string', example: 'Emergency Fund' },
                  targetAmount: { type: 'number', example: 10000 },
                  deadline: { type: 'string', format: 'date-time', example: '2025-12-31T23:59:59Z' },
                },
              },
              example: {
                name: 'Emergency Fund',
                targetAmount: 10000,
                deadline: '2025-12-31T23:59:59Z',
              },
            },
          },
        },
        responses: {
          201: { description: 'Savings goal created successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== MONTHLY BUDGET ENDPOINTS ====================
    '/monthly-budgets': {
      get: {
        tags: ['Monthly Budgets'],
        summary: 'Get all monthly budgets',
        description: 'Get all monthly budgets for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of monthly budgets',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      month: { type: 'integer', example: 12 },
                      year: { type: 'integer', example: 2024 },
                      budgetAmount: { type: 'number', example: 5000 },
                      spentAmount: { type: 'number', example: 3000 },
                    },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Monthly Budgets'],
        summary: 'Create a monthly budget',
        description: 'Create a new monthly budget.',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['month', 'year', 'budgetAmount'],
                properties: {
                  month: { type: 'integer', example: 12, minimum: 1, maximum: 12 },
                  year: { type: 'integer', example: 2024 },
                  budgetAmount: { type: 'number', example: 5000 },
                },
              },
              example: {
                month: 12,
                year: 2024,
                budgetAmount: 5000,
              },
            },
          },
        },
        responses: {
          201: { description: 'Monthly budget created successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== ATTENDANCE ENDPOINTS ====================
    '/attendance/{courseId}/today': {
      get: {
        tags: ['Attendance'],
        summary: 'Get today\'s attendance',
        description: 'Get today\'s attendance for a specific course.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'courseId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Course ID',
          },
        ],
        responses: {
          200: {
            description: 'Today\'s attendance',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    present: { type: 'boolean', example: true },
                    date: { type: 'string', format: 'date' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/attendance/{courseId}/mark': {
      post: {
        tags: ['Attendance'],
        summary: 'Mark attendance',
        description: 'Mark attendance for a course on a specific date.',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'courseId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Course ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['present'],
                properties: {
                  present: { type: 'boolean', example: true },
                  date: { type: 'string', format: 'date', example: '2024-12-02' },
                },
              },
              example: {
                present: true,
                date: '2024-12-02',
              },
            },
          },
        },
        responses: {
          201: { description: 'Attendance marked successfully' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    // ==================== ONBOARDING ENDPOINTS ====================
    '/onboarding/start': {
      post: {
        tags: ['Onboarding'],
        summary: 'Start onboarding',
        description: 'Start the onboarding process for a new user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Onboarding started',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    questions: { type: 'array', items: { type: 'object' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/onboarding/status': {
      get: {
        tags: ['Onboarding'],
        summary: 'Get onboarding status',
        description: 'Get the onboarding status for the authenticated user.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Onboarding status',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    completed: { type: 'boolean', example: false },
                    currentStep: { type: 'number', example: 1 },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
  },
};
