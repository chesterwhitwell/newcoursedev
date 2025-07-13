import os
import openai

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'a-default-secret-key-for-development')
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    UNSPLASH_ACCESS_KEY = os.getenv("UNSPLASH_ACCESS_KEY")
    client = None
    COURSES_DIR = os.getenv("COURSES_DIR", "courses")
    PROMPTS_DIR = "prompts"

    COMMON_ENGAGEMENT_PROPERTIES = [
        ('name', {'type': 'text', 'label': 'Name', 'required': True}),
        ('description', {'type': 'wysiwyg', 'label': 'Description', 'required': True}),
        ('resources', {'type': 'text', 'label': 'Resources'}),
        ('responsibility', {'type': 'text', 'label': 'Responsibility'}),
        ('phase', {
            'type': 'select',
            'label': '9s Phase',
            'options': ['Stimulate', 'Synthesise', 'Solidify', 'Scrutinise', 'Summarise', 'Share', 'Survey', 'Select', 'Steer']
        })
    ]

    # To add a new engagement type, add a new entry to this dictionary.
    # The key is the name of the engagement type.
    # The value is a dictionary with a 'properties' key.
    # The 'properties' dictionary contains the type-specific properties for the engagement.
    # Each property is a dictionary with 'type' and 'label' keys.
    # The 'type' determines the input field type (e.g., 'text', 'number', 'textarea', 'select').
    # The 'label' is the display name for the input field.
    ENGAGEMENT_TYPES = {
        'Inline Text': {
            'properties': {
                'word_count': {'type': 'number', 'label': 'Word Count'}
            }
        },
        'Graphics': {
            'properties': {
                'image_url': {'type': 'image_picker', 'label': 'Image'}
            }
        },
        'Readings': {
            'properties': {
                'word_count': {'type': 'number', 'label': 'Word Count'},
                'level': {
                    'type': 'select',
                    'label': 'Level',
                    'options': ['Narrative', 'Survey', 'Understand', 'Engage']
                }
            }
        },
        'DX Interactives': {
            'properties': {
                'screens': {'type': 'number', 'label': 'Number of Screens/Slides'}
            }
        },
        'Videos': {
            'properties': {
                'video_url': {'type': 'video_picker', 'label': 'Video'},
                'duration': {'type': 'number', 'label': 'Duration (minutes)'},
                'level': {
                    'type': 'select',
                    'label': 'Level',
                    'options': ['Narrative', 'Instruction', 'Example', 'Context']
                }
            }
        },
        'LMS Tasks': {
            'properties': {}
        }
        # Example of a new engagement type:
        # 'Quiz': {
        #     'properties': {
        #         'questions': {'type': 'number', 'label': 'Number of Questions'},
        #         'time_limit': {'type': 'number', 'label': 'Time Limit (minutes)'}
        #     }
        # }
    }

    READING_SCALES = {
        'Narrative': 100,
        'Survey': 150,
        'Understand': 200,
        'Engage': 250
    }

    VIDEO_SCALES = {
        'Narrative': 1,
        'Instruction': 2.5,
        'Example': 1.5,
        'Context': 1.8
    }

    SPLIT_ENGAGEMENT_TIME = True

def init_openai(api_key):
    Config.client = openai.OpenAI(api_key=api_key)
