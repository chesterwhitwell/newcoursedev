from flask import Flask
from dotenv import load_dotenv
from app.config import Config, init_openai
from app.routes.main import main_bp
from app.routes.course import course_bp
from app.routes.api import api_bp

load_dotenv()

app = Flask(__name__, template_folder='app/templates', static_folder='app/static')
app.config.from_object(Config)

init_openai(app.config['OPENAI_API_KEY'])

app.register_blueprint(main_bp)
app.register_blueprint(course_bp)
app.register_blueprint(api_bp, url_prefix='/api')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
