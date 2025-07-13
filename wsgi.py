from flask import Flask, send_from_directory
import os
from dotenv import load_dotenv
from flask_login import LoginManager
from app.config import Config, init_openai
from app.routes.main import main_bp
from app.routes.course import course_bp
from app.routes.api import api_bp
from app.routes.auth import auth_bp
from app.services.auth_service import get_user_by_id

load_dotenv()

app = Flask(__name__, template_folder='app/templates', static_folder='app/static')
app.config.from_object(Config)

init_openai(app.config['OPENAI_API_KEY'])

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'auth_bp.login'

@login_manager.user_loader
def load_user(user_id):
    return get_user_by_id(user_id)

app.register_blueprint(main_bp)
app.register_blueprint(course_bp)
app.register_blueprint(api_bp, url_prefix='/api')
app.register_blueprint(auth_bp)

# Serve course assets
@app.route('/courses/<course_id>/assets/<path:filename>')
def serve_course_asset(course_id, filename):
    return send_from_directory(os.path.join(app.config['COURSES_DIR'], course_id, 'assets'), filename)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
