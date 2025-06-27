import os
import json
import uuid
import requests
from flask import current_app
from app.config import Config
from pydantic import BaseModel
from typing import List, Dict

class LearningOutcome(BaseModel):
    tlo: str
    aligned_los: List[str]

class Topic(BaseModel):
    title: str
    description: str
    learning_outcomes: List[LearningOutcome]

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
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": {
                                    "tlo": {"type": "string"},
                                    "aligned_los": {"type": "array", "items": {"type": "string"}}
                                },
                                "required": ["tlo", "aligned_los"]
                            }
                        }
                    },
                    "required": ["title", "description", "learning_outcomes"]
                }
            }
        },
        "required": ["course_map"]
    }
}

alignment_schema = {
    "name": "alignment_response",
    "schema": {
        "type": "object",
        "properties": {
            "learning_outcomes": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "learning_outcome": {"type": "string"},
                        "skills_knowledge": {"type": "array", "items": {"type": "string"}},
                        "industry_evidence": {"type": "array", "items": {"type": "string"}}
                    },
                    "required": ["learning_outcome", "skills_knowledge", "industry_evidence"]
                }
            }
        },
        "required": ["learning_outcomes"]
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
        
        response = Config.client.chat.completions.create(
            model="gpt-4o-2024-08-06",
            messages=[
                {"role": "system", "content": prompt},
                {"role": "user", "content": description}
            ],
            response_format={"type": "json_schema", "json_schema": alignment_schema},
            temperature=0.7,
        )
        
        alignment_data = json.loads(response.choices[0].message.content)
        return alignment_data.get('learning_outcomes', [])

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
            temperature=0.9,
        )
        
        course_map_data = json.loads(response.choices[0].message.content)
        return course_map_data.get('course_map', [])

    @staticmethod
    def generate_image(course_id, prompt):
        response = Config.client.images.generate(
            model="dall-e-3",
            prompt=prompt,
            size="1024x1024",
            quality="standard",
            n=1,
        )

        image_url = response.data[0].url
        
        # Download the image and save it to the assets folder
        image_response = requests.get(image_url)
        if image_response.status_code == 200:
            filename = f"{uuid.uuid4()}.png"
            assets_dir = os.path.join(current_app.config['COURSES_DIR'], course_id, 'assets')
            os.makedirs(assets_dir, exist_ok=True)
            file_path = os.path.join(assets_dir, filename)
            with open(file_path, 'wb') as f:
                f.write(image_response.content)
            
            # Construct a relative URL for the asset
            asset_url = f"/courses/{course_id}/assets/{filename}"
            return asset_url
        else:
            raise Exception("Failed to download generated image.")
