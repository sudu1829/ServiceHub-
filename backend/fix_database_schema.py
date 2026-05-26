#!/usr/bin/env python3
"""
Database schema fix script for Provider Approval System
This script will recreate the database with the updated schema
"""

import os
import sys
from flask import Flask
from models import db, initialize_db, User, ServiceProvider, ProviderApprovalRequest
from werkzeug.security import generate_password_hash

def fix_database_schema():
    """Recreate database with updated schema"""
    
    print("🔧 Fixing Database Schema for Provider Approval System")
    print("=" * 60)
    
    # Create Flask app
    app = Flask(__name__)
    
    # Configure database
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///instance/database.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Check if database file exists
    db_path = os.path.join(os.getcwd(), 'instance', 'database.db')
    
    if os.path.exists(db_path):
        print(f"📁 Found existing database: {db_path}")
        print("⚠️  This will delete the existing database and create a new one!")
        
        response = input("Do you want to continue? (y/N): ")
        if response.lower() != 'y':
            print("❌ Operation cancelled")
            return
        
        # Backup existing database
        backup_path = db_path + '.backup'
        try:
            import shutil
            shutil.copy2(db_path, backup_path)
            print(f"💾 Database backed up to: {backup_path}")
        except Exception as e:
            print(f"⚠️  Could not create backup: {str(e)}")
        
        # Remove existing database
        os.remove(db_path)
        print("🗑️  Old database removed")
    
    # Initialize database with new schema
    with app.app_context():
        # Initialize database
        initialize_db(app)
        print("✅ New database created with updated schema")
        
        # Create admin user
        admin_email = "prohub322@gmail.com"
        existing_admin = User.query.filter_by(email=admin_email).first()
        
        if not existing_admin:
            admin_user = User(
                first_name="Admin",
                last_name="User",
                username="admin",
                email=admin_email,
                phone="+1234567890",
                password=generate_password_hash("Admin@123"),
                user_type="admin",
                is_verified=True
            )
            
            db.session.add(admin_user)
            db.session.commit()
            print(f"👑 Admin user created: {admin_email} / Admin@123")
        else:
            print(f"👑 Admin user already exists: {admin_email}")
        
        # Verify new schema
        print("\n🔍 Verifying new schema...")
        
        # Check ServiceProvider table columns
        inspector = db.inspect(db.engine)
        columns = inspector.get_columns('service_provider')
        column_names = [col['name'] for col in columns]
        
        required_columns = [
            'provider_name', 'work_types', 'city', 'service_radius',
            'profile_completed', 'is_approved', 'approval_requested',
            'approval_requested_at', 'approved_at', 'approved_by'
        ]
        
        print(f"📋 ServiceProvider table columns: {len(column_names)}")
        for col in required_columns:
            if col in column_names:
                print(f"   ✅ {col}")
            else:
                print(f"   ❌ {col} (MISSING)")
        
        # Check if ProviderApprovalRequest table exists
        tables = inspector.get_table_names()
        if 'provider_approval_request' in tables:
            print(f"✅ ProviderApprovalRequest table exists")
        else:
            print(f"❌ ProviderApprovalRequest table missing")
    
    print(f"\n{'=' * 60}")
    print("🎉 Database schema update completed!")
    print("\n📋 Next steps:")
    print("1. Restart your Flask backend server")
    print("2. Test registration as a service provider")
    print("3. Test the profile creation flow")
    print("4. Test admin approval workflow")
    print(f"\n👑 Admin login: admin@prohub.com / admin123")

if __name__ == "__main__":
    fix_database_schema() 