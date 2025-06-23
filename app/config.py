import os
from dotenv import load_dotenv
import openai

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("FLASK_SECRET_KEY", "a_default_secret_key")
    OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

client = openai.OpenAI(api_key=Config.OPENAI_API_KEY)
