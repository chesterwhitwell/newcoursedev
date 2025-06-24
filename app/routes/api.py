import os
import json
from flask import Blueprint, request, redirect, url_for, flash
from pydantic import BaseModel
from typing import List, Dict
from app.config import Config

class Alignment(BaseModel):
    learning_outcome: str
    skills_knowledge: List[str]
    industry_evidence: List[str]

class AlignmentResponse(BaseModel):
    learning_outcomes: List[Alignment]

class Topic(BaseModel):
    title: str
    description: str
    learning_outcomes: Dict[str, List[str]]

course_map_schema = {
    "name": "course_map_response",
    "schema": {
        "type": "object",
        "properties": {
            "course_map": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "title": {"type": "string"},
                        "description": {"type": "string"},
                        "learning_outcomes": {
                            "type": "object",
                            "additionalProperties": {"type": "array", "items": {"type": "string"}}
                        }
                    },
                    "required": ["title", "description", "learning_outcomes"]
                }
            }
        },
        "required": ["course_map"]
    }
}


api_bp = Blueprint('api', __name__)

COURSES_DIR = "courses"

@api_bp.route('/course/<id>/generate_alignment', methods=['POST'])
def generate_alignment(id):
    description_path = os.path.join(COURSES_DIR, id, 'description.md')
    if not os.path.exists(description_path):
        flash('Course description not found.', 'error')
        return redirect(url_for('course.course_alignment', id=id))

    with open(description_path, 'r') as f:
        description = f.read()

    with open('prompts/alignment_prompt.txt', 'r') as f:
        prompt = f.read()

    try:
        response = Config.client.responses.parse(
            model="gpt-4o-2024-08-06",
            input=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": description}
            ],
            text_format=AlignmentResponse,
            temperature=0.7,
        )
        
        parsed_response = response.output_parsed
        
        alignment_data = [alignment.dict() for alignment in parsed_response.learning_outcomes]

        alignment_path = os.path.join(COURSES_DIR, id, 'alignment.json')
        with open(alignment_path, 'w') as f:
            json.dump(alignment_data, f, indent=2)

        flash('Alignment table generated successfully!', 'success')
    except Exception as e:
        flash(f'Error generating alignment table: {e}', 'error')

    return redirect(url_for('course.course_alignment', id=id))

@api_bp.route('/course/<id>/generate_course_map', methods=['POST'])
def generate_course_map(id):
    num_topics = request.form.get('num_topics', 12)
    description_path = os.path.join(COURSES_DIR, id, 'description.md')
    alignment_path = os.path.join(COURSES_DIR, id, 'alignment.json')

    if not os.path.exists(description_path) or not os.path.exists(alignment_path):
        flash('Course description and alignment table are required to generate a course map.', 'error')
        return redirect(url_for('course.course_map', id=id))

    with open(description_path, 'r') as f:
        description = f.read()
    with open(alignment_path, 'r') as f:
        alignment_table = f.read()
    with open('prompts/course_map_prompt.txt', 'r') as f:
        prompt = f.read()

    full_prompt = f"{prompt}\n\nCourse Description:\n{description}\n\nAlignment Table:\n{alignment_table}\n\nNumber of Topics: {num_topics}"

    try:
        response = Config.client.chat.completions.create(
            model="gpt-4o-2024-08-06",
            messages=[
                {"role": "system", "content": "You are a course design assistant."},
                {"role": "user", "content": full_prompt}
            ],
            response_format={"type": "json_schema", "json_schema": course_map_schema},
            temperature=0.7,
        )
        
        course_map_data = json.loads(response.choices[0].message.content)
        course_map_data = course_map_data.get('course_map', [])

        course_map_path = os.path.join(COURSES_DIR, id, 'course_map.json')
        with open(course_map_path, 'w') as f:
            json.dump(course_map_data, f, indent=2)

        flash('Course map generated successfully!', 'success')
    except Exception as e:
        flash(f'Error generating course map: {e}', 'error')

    return redirect(url_for('course.course_map', id=id))
