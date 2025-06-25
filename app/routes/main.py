import os
import json
from flask import Blueprint, render_template, current_app

main_bp = Blueprint('main', __name__)

@main_bp.route('/')
def index():
    courses_dir = current_app.config['COURSES_DIR']
    courses = []
    if os.path.exists(courses_dir):
        for course_id in os.listdir(courses_dir):
            meta_path = os.path.join(courses_dir, course_id, 'course_meta.json')
            if os.path.exists(meta_path):
                with open(meta_path, 'r') as f:
                    meta = json.load(f)
                    courses.append(meta)
    return render_template('index.html', courses=courses)
