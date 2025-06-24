import os
import json
from app.config import Config
from pydantic import BaseModel
from typing import List, Dict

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

class AIService:
    @staticmethod
    def get_prompt(prompt_name):
        path = os.path.join(Config.PROMPTS_DIR, prompt_name)
        with open(path, 'r') as f:
            return f.read()

    @staticmethod
    def generate_alignment_data(description):
        prompt = AIService.get_prompt('alignment_prompt.txt')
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
        return [alignment.dict() for alignment in parsed_response.learning_outcomes]

    @staticmethod
    def generate_course_map_data(description, alignment_table, num_topics):
        prompt = AIService.get_prompt('course_map_prompt.txt')
        alignment_table_str = json.dumps(alignment_table, indent=2)
        full_prompt = f"{prompt}\n\nCourse Description:\n{description}\n\nAlignment Table:\n{alignment_table_str}\n\nNumber of Topics: {num_topics}"
        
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
        return course_map_data.get('course_map', [])
