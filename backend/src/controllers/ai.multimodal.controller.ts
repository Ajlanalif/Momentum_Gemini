import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8001';

// 20MB file size limit
const MAX_FILE_SIZE = 20 * 1024 * 1024;

interface ExtractedData {
  course_name?: string;
  course_code?: string;
  instructor?: string;
  topics?: string[];
  assignments?: Array<{ title: string; description?: string; dueDate?: string }>;
  exams?: Array<{ title: string; date?: string; topics?: string[] }>;
  schedule?: Array<{ week: number; topic: string; readings?: string }>;
  title?: string;
  description?: string;
  due_date?: string;
  requirements?: string[];
}

interface DocumentExtractionResponse {
  document_type: 'syllabus' | 'assignment' | 'notes' | 'exam' | 'unknown';
  confidence: number;
  extracted_data: ExtractedData | null;
  suggested_course: { id: string; name: string; code?: string } | null;
  message: string;
  requires_confirmation: boolean;
}

interface VoiceTranscriptionResponse {
  transcription: string;
  language?: string;
  confidence?: number;
}

/**
 * Process image for document extraction (syllabus, assignment, etc.)
 * Extracts text and structured data, suggests matching course
 */
export const processImage = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { image_base64, mime_type, message } = req.body;

    if (!image_base64) {
      return res.status(400).json({
        success: false,
        error: 'No image data provided'
      });
    }

    // Check base64 size (approximate - actual bytes are ~75% of base64 length)
    const estimatedSize = (image_base64.length * 3) / 4;
    if (estimatedSize > MAX_FILE_SIZE) {
      return res.status(400).json({
        success: false,
        error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`
      });
    }

    // Call AI service for image processing
    const response = await axios.post<DocumentExtractionResponse>(
      `${AI_SERVICE_URL}/multimodal/process/image`,
      {
        user_id: userId,
        image_base64,
        mime_type: mime_type || 'image/jpeg',
        message: message || ''
      },
      {
        timeout: 60000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    return res.json({
      success: true,
      data: response.data
    });

  } catch (error: any) {
    console.error('Error processing image:', error?.response?.data || error.message);
    return res.status(500).json({
      success: false,
      error: error?.response?.data?.detail || 'Failed to process image'
    });
  }
};

/**
 * Process audio for speech-to-text transcription
 */
export const processAudio = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { audio_base64, mime_type } = req.body;

    if (!audio_base64) {
      return res.status(400).json({
        success: false,
        error: 'No audio data provided'
      });
    }

    // Check base64 size
    const estimatedSize = (audio_base64.length * 3) / 4;
    if (estimatedSize > MAX_FILE_SIZE) {
      return res.status(400).json({
        success: false,
        error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`
      });
    }

    // Call AI service for audio transcription
    const response = await axios.post<VoiceTranscriptionResponse>(
      `${AI_SERVICE_URL}/multimodal/process/audio`,
      {
        user_id: userId,
        audio_base64,
        mime_type: mime_type || 'audio/webm'
      },
      {
        timeout: 60000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    return res.json({
      success: true,
      data: response.data
    });

  } catch (error: any) {
    console.error('Error processing audio:', error?.response?.data || error.message);
    return res.status(500).json({
      success: false,
      error: error?.response?.data?.detail || 'Failed to process audio'
    });
  }
};

/**
 * Save extracted syllabus data to a course
 */
export const saveSyllabus = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { courseId, extractedData, createNewCourse } = req.body;

    if (!extractedData) {
      return res.status(400).json({
        success: false,
        error: 'No extracted data provided'
      });
    }

    const {
      course_name,
      course_code,
      instructor,
      topics,
      assignments,
      exams,
      schedule
    } = extractedData as ExtractedData;

    // If creating new course or updating existing
    if (createNewCourse) {
      // Create new course with syllabus data
      const newCourse = await prisma.course.create({
        data: {
          userId,
          courseName: course_name || 'Unnamed Course',
          courseCode: course_code || undefined,
          description: instructor ? `Instructor: ${instructor}` : undefined,
          syllabus: JSON.stringify({
            instructor,
            topics,
            schedule,
            extractedAt: new Date().toISOString()
          }),
          credits: 3 // Default credits
        }
      });

      // Create assignments if extracted
      if (assignments && assignments.length > 0) {
        await prisma.assignment.createMany({
          data: assignments.map(a => ({
            courseId: newCourse.id,
            title: a.title,
            description: a.description || undefined,
            dueDate: a.dueDate ? new Date(a.dueDate) : undefined,
            status: 'pending',
            aiGenerated: true
          }))
        });
      }

      // Create exams if extracted
      if (exams && exams.length > 0) {
        await prisma.exam.createMany({
          data: exams.map(e => ({
            courseId: newCourse.id,
            title: e.title,
            date: e.date ? new Date(e.date) : new Date(),
            topics: e.topics || []
          }))
        });
      }

      return res.json({
        success: true,
        data: {
          course: newCourse,
          assignmentsCreated: assignments?.length || 0,
          examsCreated: exams?.length || 0
        },
        message: `Course "${newCourse.courseName}" created with syllabus data`
      });

    } else if (courseId) {
      // Update existing course
      const existingCourse = await prisma.course.findFirst({
        where: {
          id: courseId,
          userId
        }
      });

      if (!existingCourse) {
        return res.status(404).json({
          success: false,
          error: 'Course not found'
        });
      }

      // Update course with syllabus
      const updatedCourse = await prisma.course.update({
        where: { id: courseId },
        data: {
          syllabus: JSON.stringify({
            instructor,
            topics,
            schedule,
            extractedAt: new Date().toISOString()
          }),
          description: instructor 
            ? (existingCourse.description ? `${existingCourse.description}\nInstructor: ${instructor}` : `Instructor: ${instructor}`)
            : existingCourse.description
        }
      });

      // Create assignments if extracted
      let assignmentsCreated = 0;
      if (assignments && assignments.length > 0) {
        const result = await prisma.assignment.createMany({
          data: assignments.map(a => ({
            courseId,
            title: a.title,
            description: a.description || undefined,
            dueDate: a.dueDate ? new Date(a.dueDate) : undefined,
            status: 'pending',
            aiGenerated: true
          }))
        });
        assignmentsCreated = result.count;
      }

      // Create exams if extracted
      let examsCreated = 0;
      if (exams && exams.length > 0) {
        const result = await prisma.exam.createMany({
          data: exams.map(e => ({
            courseId,
            title: e.title,
            date: e.date ? new Date(e.date) : new Date(),
            topics: e.topics || []
          }))
        });
        examsCreated = result.count;
      }

      return res.json({
        success: true,
        data: {
          course: updatedCourse,
          assignmentsCreated,
          examsCreated
        },
        message: `Course "${updatedCourse.courseName}" updated with syllabus data`
      });
    }

    return res.status(400).json({
      success: false,
      error: 'Either courseId or createNewCourse must be provided'
    });

  } catch (error: any) {
    console.error('Error saving syllabus:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to save syllabus data'
    });
  }
};

/**
 * Save extracted assignment data
 */
export const saveAssignment = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { courseId, extractedData } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        error: 'Course ID is required'
      });
    }

    if (!extractedData) {
      return res.status(400).json({
        success: false,
        error: 'No extracted data provided'
      });
    }

    // Verify course belongs to user
    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        userId
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    const { title, description, due_date, requirements } = extractedData as ExtractedData;

    // Create the assignment
    const assignment = await prisma.assignment.create({
      data: {
        courseId,
        title: title || 'Untitled Assignment',
        description: description || (requirements?.join('\n') || undefined),
        dueDate: due_date ? new Date(due_date) : undefined,
        status: 'pending',
        aiGenerated: true
      }
    });

    return res.json({
      success: true,
      data: assignment,
      message: `Assignment "${assignment.title}" added to ${course.courseName}`
    });

  } catch (error: any) {
    console.error('Error saving assignment:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to save assignment'
    });
  }
};

/**
 * Multimodal chat - handles messages with optional image/audio attachments
 */
export const multimodalChat = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { message, image_base64, audio_base64, mime_type, conversation_history } = req.body;

    // Get user info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { firstName: true, lastName: true }
    });

    const userName = user
      ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
      : undefined;

    // Call AI service multimodal chat endpoint
    const response = await axios.post(
      `${AI_SERVICE_URL}/multimodal/chat`,
      {
        user_id: userId,
        user_name: userName,
        message,
        image_base64,
        audio_base64,
        mime_type,
        conversation_history
      },
      {
        timeout: 60000,
        headers: { 'Content-Type': 'application/json' }
      }
    );

    return res.json({
      success: true,
      data: response.data
    });

  } catch (error: any) {
    console.error('Error in multimodal chat:', error?.response?.data || error.message);
    return res.status(500).json({
      success: false,
      error: error?.response?.data?.detail || 'Failed to process multimodal chat'
    });
  }
};
