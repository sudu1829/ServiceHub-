#!/usr/bin/env python3
"""
Create admin user for testing authentication flow
"""

import sys
import os
from werkzeug.security import generate_password_hash

# Add the backend directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import db, User

def create_admin_user():
    """Create admin user for testing"""
    
    with app.app_context():
        print("Creating admin user...")
        
        # Check if admin user exists
        admin = User.query.filter_by(email='admin@prohub.com').first()
        
        if not admin:
            admin = User(
                first_name='Admin',
                last_name='User',
                username='admin',
                email='admin@prohub.com',
                phone='+1 (555) 999-0000',
                password=generate_password_hash('admin123'),
                is_verified=True,
                user_type='admin'
            )
            db.session.add(admin)
            db.session.commit()
            print("✅ Admin user created successfully")
        else:
            print("✅ Admin user already exists")
            
        # Update user type if needed
        if admin.user_type != 'admin':
            admin.user_type = 'admin'
            db.session.commit()
            print("✅ Admin user type updated")
            
        print(f"   Email: {admin.email}")
        print(f"   User Type: {admin.user_type}")
        print(f"   Is Verified: {admin.is_verified}")
        
        # Check other test users
        provider = User.query.filter_by(email='provider@test.com').first()
        customer = User.query.filter_by(email='customer@test.com').first()
        
        print(f"\nProvider user exists: {'✅' if provider else '❌'}")
        if provider:
            print(f"   Provider type: {provider.user_type}")
            
        print(f"Customer user exists: {'✅' if customer else '❌'}")
        if customer:
            print(f"   Customer type: {customer.user_type}")
        
        print("\nTest Login Credentials:")
        print("🔑 Admin: admin@prohub.com / admin123")
        print("🔧 Provider: provider@test.com / password123") 
        print("👤 Customer: customer@test.com / password123")

if __name__ == "__main__":
    create_admin_user() 