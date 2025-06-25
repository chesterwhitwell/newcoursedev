import json
import uuid
from flask import Blueprint, request, redirect, url_for, flash, jsonify
from app.services.course_service import CourseService
from app.services.ai_service import AIService
from app.config import Config

api_bp = Blueprint('api', __name__)

@api_bp.route('/course/<id>/generate_alignment', methods=['POST'])
def generate_alignment(id):
    description = CourseService.get_course_description(id)
    if not description:
        flash('Course description not found.', 'error')
        return redirect(url_for('course.course_alignment', id=id))

    try:
        alignment_data = AIService.generate_alignment_data(description)
        CourseService.save_alignment_data(id, alignment_data)
        flash('Alignment table generated successfully!', 'success')
    except Exception as e:
        flash(f'Error generating alignment table: {e}', 'error')

    return redirect(url_for('course.course_alignment', id=id))

@api_bp.route('/course/<id>/generate_course_map', methods=['POST'])
def generate_course_map(id):
    num_topics = request.form.get('num_topics', 12)
    description = CourseService.get_course_description(id)
    alignment_table = CourseService.get_alignment_data(id)

    if not description or not alignment_table:
        flash('Course description and alignment table are required to generate a course map.', 'error')
        return redirect(url_for('course.course_map', id=id))

    try:
        course_map_data = AIService.generate_course_map_data(description, alignment_table, num_topics)
        for topic in course_map_data:
            topic['id'] = str(uuid.uuid4())
        CourseService.save_course_map(id, course_map_data)
        flash('Course map generated successfully!', 'success')
    except Exception as e:
        flash(f'Error generating course map: {e}', 'error')

    return redirect(url_for('course.course_map', id=id))

import logging

# ... (rest of the imports)

@api_bp.route('/course/<id>/save_course_map', methods=['POST'])
def save_course_map(id):
    course_map_data = request.form.get('course_map_data')
    logging.info(f"Received course_map_data: {course_map_data}")
    if course_map_data:
        try:
            data = json.loads(course_map_data)
            CourseService.save_course_map(id, data)
            return {"message": "Course map saved successfully."}
        except Exception as e:
            logging.error(f"Error saving course map for course {id}: {e}", exc_info=True)
            return {"message": f"Error saving course map: {e}"}, 500
    return {"message": "No data to save."}, 400

@api_bp.route('/engagement-schema', methods=['GET'])
def get_engagement_schema():
    schema = {
        'common_properties': [
            {'id': prop[0], 'config': prop[1]} for prop in Config.COMMON_ENGAGEMENT_PROPERTIES
        ],
        'engagement_types': Config.ENGAGEMENT_TYPES
    }
    return jsonify(schema)

@api_bp.route('/course/<id>/save_alignment_table', methods=['POST'])
def save_alignment_table(id):
    alignment_data = request.form.get('alignment_data')
    logging.info(f"Received alignment_data: {alignment_data}")
    if alignment_data:
        try:
            data = json.loads(alignment_data)
            CourseService.save_alignment_data(id, data)
            return {"message": "Alignment table saved successfully."}
        except Exception as e:
            logging.error(f"Error saving alignment table for course {id}: {e}", exc_info=True)
            return {"message": f"Error saving alignment table: {e}"}, 500
    return {"message": "No data to save."}, 400
