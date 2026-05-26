#!/usr/bin/env python3
"""
Fix provider profile for test user
"""

import sys
import os

# Add the backend directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import db, User, ServiceProvider

def fix_provider_profile():
    """Ensure provider test user has proper ServiceProvider profile"""
    
    with app.app_context():
        print("Checking provider test user...")
        
        # Get provider user
        provider_user = User.query.filter_by(email='provider@test.com').first()
        
        if not provider_user:
            print("❌ Provider test user not found")
            return
            
        print(f"✅ Provider user found: ID={provider_user.id}, Type={provider_user.user_type}")
        
        # Check if ServiceProvider profile exists
        provider_profile = ServiceProvider.query.filter_by(user_id=provider_user.id).first()
        
        if provider_profile:
            print(f"✅ ServiceProvider profile exists: ID={provider_profile.id}")
        else:
            print("❌ ServiceProvider profile missing - creating one...")
            
            # Create ServiceProvider profile
            new_provider = ServiceProvider(
                user_id=provider_user.id,
                profession='Professional Services',
                company_name='Test Provider Company',
                description='Test service provider for platform testing',
                experience_years=5,
                street_address='123 Provider Street',
                city='Test City',
                state='Test State', 
                postal_code='12345',
                country='Test Country',
                service_radius=25,
                website='https://testprovider.com',
                hourly_rate=75.0,
                available_hours='9:00 AM - 6:00 PM',
                skills='Plumbing, Electrical, General Maintenance'
            )
            
            db.session.add(new_provider)
            db.session.commit()
            print(f"✅ Created ServiceProvider profile: ID={new_provider.id}")
        
        # Ensure user_type is set correctly
        if provider_user.user_type != 'provider':
            provider_user.user_type = 'provider'
            db.session.commit()
            print(f"✅ Updated user_type to 'provider'")
        else:
            print(f"✅ User type already correct: {provider_user.user_type}")
            
        print("\n🎉 Provider setup complete!")
        print("Test login: provider@test.com / password123")

if __name__ == "__main__":
    fix_provider_profile() 