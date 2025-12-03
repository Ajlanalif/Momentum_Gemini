# routes/multimodal.py
"""
Multimodal processing routes for image and audio handling.
Handles document extraction (syllabus, assignments) and voice transcription.
"""
import json
import re
from fastapi import APIRouter, HTTPException
from models import (
    MultimodalChatRequest,
    DocumentExtractionResponse,
    VoiceTranscriptionResponse
)
from ai_client import call_gemini_multimodal, call_gemini_generate
from database import get_user_courses

router = APIRouter(prefix="/multimodal", tags=["multimodal"])


def extract_json_from_response(response: str) -> dict:
    """Extract JSON from Gemini response that may contain markdown code blocks."""
    # Try to find JSON in markdown code blocks
    json_match = re.search(r'```(?:json)?\s*(\{[\s\S]*?\})\s*```', response)
    if json_match:
        try:
            return json.loads(json_match.group(1))
        except json.JSONDecodeError:
            pass
    
    # Try to find raw JSON object
    json_match = re.search(r'\{[\s\S]*\}', response)
    if json_match:
        try:
            return json.loads(json_match.group(0))
        except json.JSONDecodeError:
            pass
    
    return {}


@router.post("/process/image", response_model=DocumentExtractionResponse)
async def process_image(request: MultimodalChatRequest):
    """
    Process an uploaded image or PDF document to extract information.
    Detects if it is a syllabus, assignment, or other document.
    Attempts to match with existing courses.
    """
    if not request.image_base64:
        raise HTTPException(status_code=400, detail="No document data provided")
    
    # Get user's existing courses for matching
    user_courses = []
    try:
        courses = await get_user_courses(request.user_id)
        user_courses = [{"id": c.get("id"), "name": c.get("name"), "code": c.get("code")} for c in courses]
    except Exception as e:
        print(f"Error fetching user courses: {e}")
    
    courses_context = ""
    if user_courses:
        courses_context = f"""
The user has these courses in their system:
{json.dumps(user_courses, indent=2)}

Try to match the document to one of these courses based on course name or code.
"""
    
    # First, analyze the document type
    analysis_prompt = f"""Analyze this document (image or PDF) and determine what type of academic document it is.
Look for:
1. Is it a course syllabus? (contains course info, schedule, topics, grading)
2. Is it an assignment/homework? (contains task description, due date, requirements)
3. Is it lecture notes or study material?
4. Is it an exam or quiz?

{courses_context}

Respond with a JSON object:
{{
    "document_type": "syllabus" | "assignment" | "notes" | "exam" | "unknown",
    "confidence": 0.0 to 1.0,
    "detected_course_name": "course name if visible",
    "detected_course_code": "course code if visible (e.g., CSE101, MATH201)",
    "matched_course_id": "id from user's courses if matched, null otherwise",
    "brief_description": "one line description of what you see"
}}"""
    
    try:
        analysis_response = call_gemini_multimodal(
            prompt=analysis_prompt,
            image_base64=request.image_base64,
            mime_type=request.mime_type or "image/jpeg"
        )
        
        analysis = extract_json_from_response(analysis_response)
        document_type = analysis.get("document_type", "unknown")
        confidence = analysis.get("confidence", 0.5)
        matched_course_id = analysis.get("matched_course_id")
        
        # Based on document type, extract detailed information
        extracted_data = {}
        message = ""
        
        if document_type == "syllabus":
            extraction_prompt = """Extract all syllabus information from this document.
Return a JSON object with:
{
    "course_name": "full course name",
    "course_code": "course code (e.g., CSE101)",
    "instructor": "instructor name if visible",
    "topics": ["list", "of", "topics", "covered"],
    "assignments": [
        {"title": "assignment name", "description": "brief description", "dueDate": "YYYY-MM-DD if visible"}
    ],
    "exams": [
        {"title": "exam name (midterm/final)", "date": "YYYY-MM-DD if visible", "topics": ["covered topics"]}
    ],
    "schedule": [
        {"week": 1, "topic": "topic name", "readings": "reading materials"}
    ],
    "grading": "grading breakdown if visible",
    "office_hours": "office hours if visible"
}
Extract as much information as possible. Use null for fields not visible in the document."""
            
            extraction_response = call_gemini_multimodal(
                prompt=extraction_prompt,
                image_base64=request.image_base64,
                mime_type=request.mime_type or "image/jpeg"
            )
            
            extracted_data = extract_json_from_response(extraction_response)
            course_name = extracted_data.get("course_name", "Unknown Course")
            course_code = extracted_data.get("course_code", "")
            
            if matched_course_id:
                message = f"I found a syllabus for {course_code or course_name}. I matched it to your existing course. Would you like me to update the course with this syllabus information?"
            elif course_code:
                message = f"I found a syllabus for {course_code}: {course_name}. Would you like me to add this as a new course or update an existing one?"
            else:
                message = f"I found a syllabus for '{course_name}'. Would you like me to save this information?"
        
        elif document_type == "assignment":
            extraction_prompt = """Extract all assignment information from this image or PDF document.
Return a JSON object with:
{
    "title": "assignment title",
    "course_name": "course name if visible",
    "course_code": "course code if visible",
    "description": "assignment description/instructions",
    "due_date": "YYYY-MM-DD if visible, null otherwise",
    "due_time": "HH:MM if visible, null otherwise",
    "requirements": ["list", "of", "requirements"],
    "points": "total points if visible",
    "submission_format": "how to submit if specified"
}
Extract as much information as possible. Use null for fields not visible in the image."""
            
            extraction_response = call_gemini_multimodal(
                prompt=extraction_prompt,
                image_base64=request.image_base64,
                mime_type=request.mime_type or "image/jpeg"
            )
            
            extracted_data = extract_json_from_response(extraction_response)
            title = extracted_data.get("title", "Assignment")
            course_code = extracted_data.get("course_code", "")
            due_date = extracted_data.get("due_date", "")
            
            if matched_course_id:
                message = f"I found an assignment: '{title}'" + (f" due {due_date}" if due_date else "") + f". I matched it to your {course_code} course. Should I add this assignment?"
            elif course_code:
                message = f"I found an assignment: '{title}' for {course_code}" + (f" due {due_date}" if due_date else "") + ". Which course should I add this to?"
            else:
                message = f"I found an assignment: '{title}'" + (f" due {due_date}" if due_date else "") + ". Which course does this belong to?"
        
        elif document_type == "notes":
            message = "I see this is lecture notes or study material. Would you like me to summarize the key points?"
            extracted_data = {"type": "notes", "description": analysis.get("brief_description", "")}
        
        elif document_type == "exam":
            message = "I see this is an exam or quiz. Would you like me to extract the questions and create study flashcards?"
            extracted_data = {"type": "exam", "description": analysis.get("brief_description", "")}
        
        else:
            message = "I'm not sure what type of document this is. Can you tell me more about it?"
            extracted_data = {"description": analysis.get("brief_description", "")}
        
        # Find suggested course from user's courses
        suggested_course = None
        if matched_course_id:
            for course in user_courses:
                if course["id"] == matched_course_id:
                    suggested_course = course
                    break
        
        return DocumentExtractionResponse(
            document_type=document_type,
            confidence=confidence,
            extracted_data=extracted_data,
            suggested_course=suggested_course,
            message=message,
            requires_confirmation=True
        )
        
    except Exception as e:
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail=f"Error processing image: {str(e)}")


@router.post("/process/audio", response_model=VoiceTranscriptionResponse)
async def process_audio(request: MultimodalChatRequest):
    """
    Process audio recording and transcribe to text.
    Uses Gemini's multimodal capabilities for speech-to-text.
    """
    if not request.audio_base64:
        raise HTTPException(status_code=400, detail="No audio data provided")
    
    transcription_prompt = """Transcribe this audio recording accurately.
Return ONLY the transcribed text, nothing else.
If the audio is unclear or contains no speech, return "[No speech detected]".
Maintain punctuation and natural sentence structure."""
    
    try:
        transcription = call_gemini_multimodal(
            prompt=transcription_prompt,
            audio_base64=request.audio_base64,
            mime_type=request.mime_type or "audio/webm"
        )
        
        # Clean up the response
        transcription = transcription.strip()
        if transcription.startswith('"') and transcription.endswith('"'):
            transcription = transcription[1:-1]
        
        return VoiceTranscriptionResponse(
            transcription=transcription,
            language="en",  # Could be detected by Gemini in future
            confidence=0.9
        )
        
    except Exception as e:
        print(f"Error transcribing audio: {e}")
        raise HTTPException(status_code=500, detail=f"Error transcribing audio: {str(e)}")


@router.post("/chat")
async def multimodal_chat(request: MultimodalChatRequest):
    """
    Handle chat messages with optional image or audio attachments.
    Combines multimodal processing with regular chat functionality.
    """
    response_text = ""
    
    # If audio is provided, transcribe it first
    if request.audio_base64:
        transcription_result = await process_audio(request)
        # Use transcription as the message
        message = transcription_result.transcription
        if message == "[No speech detected]":
            return {"response": "I couldn't detect any speech in the audio. Could you try again?"}
    else:
        message = request.message or ""
    
    # If image is provided, process it
    if request.image_base64:
        # Check if user is asking about the image or wants extraction
        extraction_keywords = ["extract", "save", "add", "syllabus", "assignment", "scan", "read"]
        wants_extraction = any(keyword in message.lower() for keyword in extraction_keywords) if message else True
        
        if wants_extraction or not message:
            # User wants document extraction
            extraction_result = await process_image(request)
            return {
                "response": extraction_result.message,
                "extraction": {
                    "document_type": extraction_result.document_type,
                    "confidence": extraction_result.confidence,
                    "extracted_data": extraction_result.extracted_data,
                    "suggested_course": extraction_result.suggested_course,
                    "requires_confirmation": extraction_result.requires_confirmation
                }
            }
        else:
            # User is asking a question about the image
            response = call_gemini_multimodal(
                prompt=message,
                image_base64=request.image_base64,
                mime_type=request.mime_type or "image/jpeg"
            )
            return {"response": response}
    
    # Regular text chat (possibly from transcribed audio)
    if message:
        # Use regular chat endpoint logic or simple response
        response = call_gemini_generate(message)
        return {"response": response}
    
    return {"response": "I didn't receive any message or media to process."}
