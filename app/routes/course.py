import os
import json
import uuid
from datetime import datetime
from flask import Blueprint, render_template, request, redirect, url_for, flash, current_app
from flask_login import login_required

course_bp = Blueprint('course', __name__)

@course_bp.route('/create', methods=['GET', 'POST'])
@login_required
def create_course():
    if request.method == 'POST':
        title = request.form['course_title']
        code = request.form['course_code']
        
        if not title or not code:
            flash('Title and code are required.', 'error')
            return redirect(url_for('course.create_course'))

        course_id = str(uuid.uuid4())
        courses_dir = current_app.config['COURSES_DIR']
        course_dir = os.path.join(courses_dir, course_id)
        os.makedirs(course_dir, exist_ok=True)

        meta = {
            "id": course_id,
            "title": title,
            "code": code,
            "created": datetime.now().strftime("%Y-%m-%d")
        }

        with open(os.path.join(course_dir, 'course_meta.json'), 'w') as f:
            json.dump(meta, f, indent=2)

        flash('Course created successfully!', 'success')
        return redirect(url_for('course.course_description', id=course_id))

    return render_template('create_course.html')

@course_bp.route('/course/<id>/description', methods=['GET', 'POST'])
@login_required
def course_description(id):
    courses_dir = current_app.config['COURSES_DIR']
    meta_path = os.path.join(courses_dir, id, 'course_meta.json')
    if not os.path.exists(meta_path):
        flash('Course not found.', 'error')
        return redirect(url_for('main.index'))

    with open(meta_path, 'r') as f:
        meta = json.load(f)

    description_path = os.path.join(courses_dir, id, 'description.md')
    if request.method == 'POST':
        description = request.form['description']
        with open(description_path, 'w') as f:
            f.write(description)
        flash('Description saved successfully!', 'success')
        return redirect(url_for('course.course_description', id=id))

    description = ""
    if os.path.exists(description_path):
        with open(description_path, 'r') as f:
            description = f.read()

    return render_template('course_description.html', course=meta, description=description)

@course_bp.route('/course/<id>/alignment', methods=['GET', 'POST'])
@login_required
def course_alignment(id):
    courses_dir = current_app.config['COURSES_DIR']
    meta_path = os.path.join(courses_dir, id, 'course_meta.json')
    if not os.path.exists(meta_path):
        flash('Course not found.', 'error')
        return redirect(url_for('main.index'))

    with open(meta_path, 'r') as f:
        meta = json.load(f)

    alignment_path = os.path.join(courses_dir, id, 'alignment.json')

    if request.method == 'POST':
        try:
            alignment_data = json.loads(request.form['alignment_data'])
            with open(alignment_path, 'w') as f:
                json.dump(alignment_data, f, indent=2)
            flash('Alignment table saved successfully!', 'success')
        except (json.JSONDecodeError, KeyError) as e:
            flash(f'Error saving alignment table: {e}', 'error')
        return redirect(url_for('course.course_alignment', id=id))

    alignment_data = []
    if os.path.exists(alignment_path):
        with open(alignment_path, 'r') as f:
            alignment_data = json.load(f)

    return render_template('course_alignment.html', course=meta, alignment_data=alignment_data)

@course_bp.route('/course/<id>/assessment-plan', methods=['GET', 'POST'])
@login_required
def assessment_plan(id):
    courses_dir = current_app.config['COURSES_DIR']
    meta_path = os.path.join(courses_dir, id, 'course_meta.json')
    if not os.path.exists(meta_path):
        flash('Course not found.', 'error')
        return redirect(url_for('main.index'))

    with open(meta_path, 'r') as f:
        meta = json.load(f)

    alignment_path = os.path.join(courses_dir, id, 'alignment.json')
    assessment_plan_path = os.path.join(courses_dir, id, 'assessment_plan.json')

    if request.method == 'POST':
        try:
            assessment_plan_data = request.get_json()
            with open(assessment_plan_path, 'w') as f:
                json.dump(assessment_plan_data, f, indent=2)
            return jsonify({'success': True})
        except Exception as e:
            return jsonify({'success': False, 'message': str(e)}), 500

    alignment_data = []
    if os.path.exists(alignment_path):
        with open(alignment_path, 'r') as f:
            alignment_data = json.load(f)

    assessment_plan_data = {}
    if os.path.exists(assessment_plan_path):
        with open(assessment_plan_path, 'r') as f:
            assessment_plan_data = json.load(f)

    return render_template('assessment_plan.html', course=meta, alignment_data=alignment_data, assessment_plan_data=assessment_plan_data)

@course_bp.route('/course/<id>/course-map', methods=['GET', 'POST'])
@login_required
def course_map(id):
    courses_dir = current_app.config['COURSES_DIR']
    meta_path = os.path.join(courses_dir, id, 'course_meta.json')
    if not os.path.exists(meta_path):
        flash('Course not found.', 'error')
        return redirect(url_for('main.index'))
    with open(meta_path, 'r') as f:
        meta = json.load(f)
    
    course_map_path = os.path.join(courses_dir, id, 'course_map.json')

    if request.method == 'POST':
        try:
            course_map_data = json.loads(request.form['course_map_data'])
            with open(course_map_path, 'w') as f:
                json.dump(course_map_data, f, indent=2)
            flash('Course map order saved successfully!', 'success')
        except (json.JSONDecodeError, KeyError) as e:
            flash(f'Error saving course map: {e}', 'error')
        return redirect(url_for('course.course_map', id=id))

    course_map_data = []
    if os.path.exists(course_map_path):
        with open(course_map_path, 'r') as f:
            course_map_data = json.load(f)

    return render_template('course_map.html', course=meta, course_map=course_map_data)

@course_bp.route('/course/<id>/topic-plan', methods=['GET', 'POST'])
@login_required
def topic_plan(id):
    courses_dir = current_app.config['COURSES_DIR']
    meta_path = os.path.join(courses_dir, id, 'course_meta.json')
    if not os.path.exists(meta_path):
        flash('Course not found.', 'error')
        return redirect(url_for('main.index'))

    with open(meta_path, 'r') as f:
        meta = json.load(f)

    course_map_path = os.path.join(courses_dir, id, 'course_map.json')
    topic_plan_path = os.path.join(courses_dir, id, 'topic_plan.json')

    if request.method == 'POST':
        try:
            topic_plan_data = request.get_json()
            with open(topic_plan_path, 'w') as f:
                json.dump(topic_plan_data, f, indent=2)
            return {"success": True}
        except Exception as e:
            return {"success": False, "message": str(e)}, 500

    course_map_data = []
    if os.path.exists(course_map_path):
        with open(course_map_path, 'r') as f:
            course_map_data = json.load(f)

    topic_plan_data = {}
    if os.path.exists(topic_plan_path):
        with open(topic_plan_path, 'r') as f:
            topic_plan_data = json.load(f)

    # Data migration logic
    if course_map_data and 'id' not in course_map_data[0]:
        migrated_topic_plan = {}
        for i, topic in enumerate(course_map_data):
            topic_id = str(uuid.uuid4())
            old_key = f'topic-{i}'
            if old_key in topic_plan_data:
                migrated_topic_plan[topic_id] = topic_plan_data[old_key]
            topic['id'] = topic_id
        
        with open(course_map_path, 'w') as f:
            json.dump(course_map_data, f, indent=2)
        
        with open(topic_plan_path, 'w') as f:
            json.dump(migrated_topic_plan, f, indent=2)
        
        topic_plan_data = migrated_topic_plan

    return render_template('topic_plan.html', 
                           course=meta, 
                           course_map=course_map_data, 
                           topic_plan=topic_plan_data,
                           engagement_types=current_app.config['ENGAGEMENT_TYPES'],
                           reading_scales=current_app.config['READING_SCALES'],
                           video_scales=current_app.config['VIDEO_SCALES'],
                           split_engagement_time=current_app.config['SPLIT_ENGAGEMENT_TIME'])

@course_bp.route('/course/<id>/alignment/download/<format>')
@login_required
def download_alignment(id, format):
    courses_dir = current_app.config['COURSES_DIR']
    alignment_path = os.path.join(courses_dir, id, 'alignment.json')

    if not os.path.exists(alignment_path):
        flash('Alignment table not found.', 'error')
        return redirect(url_for('course.course_alignment', id=id))

    with open(alignment_path, 'r') as f:
        alignment_data = json.load(f)

    if format == 'json':
        return jsonify(alignment_data)
    elif format == 'md':
        md_content = "# Alignment Table\n\n"
        md_content += "| Learning Outcome | Skills/Knowledge | Industry Evidence |\n"
        md_content += "|---|---|---|\n"
        for item in alignment_data:
            skills = "<br>".join(f"- {s}" for s in item['skills_knowledge'])
            evidence = "<br>".join(f"- {e}" for e in item['industry_evidence'])
            md_content += f"| {item['learning_outcome']} | {skills} | {evidence} |\n"
        
        return Response(
            md_content,
            mimetype="text/markdown",
            headers={"Content-disposition": "attachment; filename=alignment.md"}
        )
    else:
        flash('Invalid format.', 'error')
        return redirect(url_for('course.course_alignment', id=id))

@course_bp.route('/course/<id>/alignment/import', methods=['POST'])
@login_required
def import_alignment(id):
    courses_dir = current_app.config['COURSES_DIR']
    alignment_path = os.path.join(courses_dir, id, 'alignment.json')
    
    if 'file' not in request.files:
        flash('No file part', 'error')
        return redirect(url_for('course.course_alignment', id=id))
    
    file = request.files['file']
    if file.filename == '':
        flash('No selected file', 'error')
        return redirect(url_for('course.course_alignment', id=id))

    try:
        if file.filename.endswith('.json'):
            alignment_data = json.load(file)
        elif file.filename.endswith('.md'):
            content = file.read().decode('utf-8')
            alignment_data = parse_alignment_md(content)
        else:
            flash('Invalid file type', 'error')
            return redirect(url_for('course.course_alignment', id=id))

        with open(alignment_path, 'w') as f:
            json.dump(alignment_data, f, indent=2)
        flash('Alignment table imported successfully!', 'success')
    except Exception as e:
        flash(f'Error importing alignment table: {e}', 'error')

    return redirect(url_for('course.course_alignment', id=id))

def parse_alignment_md(content):
    lines = content.split('\n')
    data = []
    # Skip header and separator
    for line in lines[3:]:
        if not line.strip() or line.startswith('|--'):
            continue
        parts = [p.strip() for p in line.split('|')[1:-1]]
        if len(parts) == 3:
            skills = [s.strip('- ') for s in parts[1].split('<br>') if s.strip()]
            evidence = [e.strip('- ') for e in parts[2].split('<br>') if e.strip()]
            data.append({
                "learning_outcome": parts[0],
                "skills_knowledge": skills,
                "industry_evidence": evidence
            })
    return data

@course_bp.route('/course/<id>/delete', methods=['POST'])
@login_required
def delete_course(id):
    try:
        CourseService.delete_course(id)
        flash('Course deleted successfully!', 'success')
        return jsonify({'success': True, 'redirect_url': url_for('main.index')})
    except Exception as e:
        flash(f'Error deleting course: {e}', 'error')
        return jsonify({'success': False, 'message': str(e)}), 500

@course_bp.route('/course/<id>/course-map/download/<format>')
@login_required
def download_course_map(id, format):
    courses_dir = current_app.config['COURSES_DIR']
    course_map_path = os.path.join(courses_dir, id, 'course_map.json')

    if not os.path.exists(course_map_path):
        flash('Course map not found.', 'error')
        return redirect(url_for('course.course_map', id=id))

    with open(course_map_path, 'r') as f:
        course_map_data = json.load(f)

    if format == 'json':
        return jsonify(course_map_data)
    elif format == 'md':
        md_content = "# Course Map\n\n"
        for i, topic in enumerate(course_map_data):
            md_content += f"## Topic {i+1}: {topic['title']}\n\n"
            md_content += f"**Description:** {topic['description']}\n\n"
            md_content += "**Topic Learning Outcomes:**\n"
            for j, lo in enumerate(topic['learning_outcomes']):
                md_content += f"- **{i+1}.{j+1}** {lo['tlo']} ({', '.join(lo['aligned_los'])})\n"
            md_content += "\n"

        return Response(
            md_content,
            mimetype="text/markdown",
            headers={"Content-disposition": "attachment; filename=course_map.md"}
        )
    else:
        flash('Invalid format.', 'error')
        return redirect(url_for('course.course_map', id=id))

@course_bp.route('/course/<id>/course-map/import', methods=['POST'])
@login_required
def import_course_map(id):
    courses_dir = current_app.config['COURSES_DIR']
    course_map_path = os.path.join(courses_dir, id, 'course_map.json')
    
    if 'file' not in request.files:
        flash('No file part', 'error')
        return redirect(url_for('course.course_map', id=id))
    
    file = request.files['file']
    if file.filename == '':
        flash('No selected file', 'error')
        return redirect(url_for('course.course_map', id=id))

    try:
        if file.filename.endswith('.json'):
            course_map_data = json.load(file)
        elif file.filename.endswith('.md'):
            content = file.read().decode('utf-8')
            course_map_data = parse_course_map_md(content)
        else:
            flash('Invalid file type', 'error')
            return redirect(url_for('course.course_map', id=id))

        with open(course_map_path, 'w') as f:
            json.dump(course_map_data, f, indent=2)
        flash('Course map imported successfully!', 'success')
    except Exception as e:
        flash(f'Error importing course map: {e}', 'error')

    return redirect(url_for('course.course_map', id=id))

def parse_course_map_md(content):
    topics = []
    current_topic = None
    
    for line in content.split('\n'):
        line = line.strip()
        if not line:
            continue
        
        topic_match = re.match(r'## Topic \d+: (.*)', line)
        if topic_match:
            if current_topic:
                topics.append(current_topic)
            current_topic = {
                "id": str(uuid.uuid4()),
                "title": topic_match.group(1).strip(),
                "description": "",
                "learning_outcomes": []
            }
            continue
            
        description_match = re.match(r'\*\*Description:\*\* (.*)', line)
        if description_match and current_topic:
            current_topic["description"] = description_match.group(1).strip()
            continue
            
        tlo_match = re.match(r'- \*\*\d+\.\d+\*\* (.*) \((.*)\)', line)
        if tlo_match and current_topic:
            tlo = tlo_match.group(1).strip()
            aligned_los = [lo.strip() for lo in tlo_match.group(2).split(',')]
            current_topic["learning_outcomes"].append({"tlo": tlo, "aligned_los": aligned_los})
            continue

        tlo_match_no_aligned = re.match(r'- \*\*\d+\.\d+\*\* (.*)', line)
        if tlo_match_no_aligned and current_topic:
            tlo = tlo_match_no_aligned.group(1).strip()
            current_topic["learning_outcomes"].append({"tlo": tlo, "aligned_los": []})
            continue

    if current_topic:
        topics.append(current_topic)
        
    return topics
