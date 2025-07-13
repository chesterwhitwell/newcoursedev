import json
import os
from app.models.user import User
from werkzeug.security import generate_password_hash, check_password_hash

DATA_DIR = 'data'
USERS_FILE = os.path.join(DATA_DIR, 'users.json')

def load_users():
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, 'r') as f:
        return json.load(f)

def save_users(users):
    with open(USERS_FILE, 'w') as f:
        json.dump(users, f, indent=4)

def get_user_by_id(user_id):
    users = load_users()
    user_data = users.get(user_id)
    if user_data:
        return User(id=user_id, username=user_data['username'], password=user_data['password'])
    return None

def get_user_by_username(username):
    users = load_users()
    for user_id, user_data in users.items():
        if user_data['username'] == username:
            return User(id=user_id, username=user_data['username'], password=user_data['password'])
    return None

def create_user(username, password):
    users = load_users()
    if get_user_by_username(username):
        return None
    
    user_id = str(len(users) + 1)
    hashed_password = generate_password_hash(password, method='pbkdf2:sha256')
    
    users[user_id] = {
        'username': username,
        'password': hashed_password
    }
    
    save_users(users)
    return User(id=user_id, username=username, password=hashed_password)
