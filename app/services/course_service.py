import os
import json
import shutil
from app.config import Config

class CourseService:
    @staticmethod
    def get_course_path(course_id):
        return os.path.join(Config.COURSES_DIR, course_id)

    @staticmethod
    def get_course_file_path(course_id, filename):
        return os.path.join(CourseService.get_course_path(course_id), filename)

    @staticmethod
    def get_course_description(course_id):
        path = CourseService.get_course_file_path(course_id, 'description.md')
        if not os.path.exists(path):
            return None
        with open(path, 'r') as f:
            return f.read()

    @staticmethod
    def get_alignment_data(course_id):
        path = CourseService.get_course_file_path(course_id, 'alignment.json')
        if not os.path.exists(path):
            return None
        with open(path, 'r') as f:
            return json.load(f)

    @staticmethod
    def save_alignment_data(course_id, data):
        path = CourseService.get_course_file_path(course_id, 'alignment.json')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w') as f:
            json.dump(data, f, indent=2)

    @staticmethod
    def get_course_map(course_id):
        path = CourseService.get_course_file_path(course_id, 'course_map.json')
        if not os.path.exists(path):
            return None
        with open(path, 'r') as f:
            return json.load(f)

    @staticmethod
    def save_course_map(course_id, data):
        path = CourseService.get_course_file_path(course_id, 'course_map.json')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w') as f:
            json.dump(data, f, indent=2)

    @staticmethod
    def delete_course(course_id):
        course_path = CourseService.get_course_path(course_id)
        if os.path.exists(course_path):
            shutil.rmtree(course_path)
