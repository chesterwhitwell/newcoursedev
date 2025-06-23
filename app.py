from flask import Flask
from app.config import Config
from app.routes.main import main_bp
from app.routes.course import course_bp
from app.routes.api import api_bp

app = Flask(__name__, template_folder='app/templates', static_folder='app/static')
app.config.from_object(Config)

app.register_blueprint(main_bp)
app.register_blueprint(course_bp)
app.register_blueprint(api_bp)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
