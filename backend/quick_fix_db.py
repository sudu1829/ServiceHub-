import os
from flask import Flask
from models import db, initialize_db, User
from werkzeug.security import generate_password_hash

# Remove old database
db_path = 'instance/database.db'
if os.path.exists(db_path):
    os.remove(db_path)
    print('✅ Old database removed')

# Create Flask app and initialize new database
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///instance/database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

with app.app_context():
    initialize_db(app)
    print('✅ New database created with updated schema')
    
    # Create admin user with new credentials
    admin_user = User(
        first_name='Admin',
        last_name='User', 
        username='admin',
        email='prohub322@gmail.com',
        phone='+1234567890',
        password=generate_password_hash('Admin@123'),
        user_type='admin',
        is_verified=True
    )
    
    db.session.add(admin_user)
    db.session.commit()
    print('✅ Admin user created: prohub322@gmail.com / Admin@123')
    print('🎉 Database schema fixed successfully!') 