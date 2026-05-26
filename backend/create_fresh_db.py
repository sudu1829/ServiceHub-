import os
import sys
sys.path.append('.')

from app import app
from models import db, User
from werkzeug.security import generate_password_hash

# Use the app's context to create database
with app.app_context():
    # Drop all tables and recreate them
    db.drop_all()
    db.create_all()
    print('✅ Database recreated with updated schema')
    
    # Create admin user with specified credentials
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
    print('🎉 Database setup complete!') 