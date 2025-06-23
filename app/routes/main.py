import os
import json
from flask import Blueprint, render_template

main_bp = Blueprint('main', __name__)

COURSES_DIR = "courses"

@main_bp.route('/')
def index():
    courses = []
    if os.path.exists(COURSES_DIR):
        for course_id in os.listdir(COURSES_DIR):
            meta_path = os.path.join(COURSES_DIR, course_id, 'course_meta.json')
            if os.path.exists(meta_path):
                with open(meta_path, 'r') as f:
                    meta = json.load(f)
                    courses.append(meta)
    return render_template('index.html', courses=courses)
