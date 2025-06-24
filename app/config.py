import os
import openai

class Config:
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY", "a_default_secret_key")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
    client = None

def init_openai(api_key):
    Config.client = openai.OpenAI(api_key=api_key)
