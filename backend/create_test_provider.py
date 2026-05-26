#!/usr/bin/env python3
"""
Create test provider for testing the new dashboard functionality
"""

import os
import sys
sys.path.append('.')

from app import app
from models import db, User, ServiceProvider, Service
from werkzeug.security import generate_password_hash
from datetime import datetime

# Use the app's context to create test data
with app.app_context():
    print('🧪 Creating Test Provider Data')
    print('=' * 40)
    
    # Check if test provider already exists
    test_provider_user = User.query.filter_by(email='provider@test.com').first()
    
    if test_provider_user:
        print('✅ Test provider user already exists')
        provider_profile = ServiceProvider.query.filter_by(user_id=test_provider_user.id).first()
    else:
        # Create test provider user
        test_provider_user = User(
            first_name='Test',
            last_name='Provider',
            username='test.provider',
            email='provider@test.com',
            phone='+1234567891',
            password=generate_password_hash('password123'),
            user_type='provider',
            is_verified=True
        )
        
        db.session.add(test_provider_user)
        db.session.commit()
        print('✅ Test provider user created: provider@test.com / password123')
        
        # Create provider profile
        provider_profile = ServiceProvider(
            user_id=test_provider_user.id,
            provider_name='Test Service Provider',
            work_types='Computer Services,Plumbing,Electrical Services',
            city='Test City',
            service_radius=25,
            description='A test provider for API testing and development',
            experience_years=5,
            hourly_rate=50.0,
            profile_completed=True,
            is_approved=True,
            approval_requested=True,
            approval_requested_at=datetime.utcnow(),
            approved_at=datetime.utcnow(),
            approved_by=1  # Admin user ID
        )
        
        db.session.add(provider_profile)
        db.session.commit()
        print('✅ Provider profile created and approved')
    
    # Create some test services
    existing_services = Service.query.filter_by(provider_id=test_provider_user.id).count()
    
    if existing_services == 0:
        test_services = [
            {
                'name': 'Computer Repair',
                'category': 'Computer Services',
                'description': 'Professional computer repair and troubleshooting',
                'price': 75.0,
                'duration': 90,
                'location': 'Customer Location'
            },
            {
                'name': 'Plumbing Installation',
                'category': 'Plumbing',
                'description': 'Installation of new plumbing fixtures',
                'price': 100.0,
                'duration': 120,
                'location': 'Customer Location'
            },
            {
                'name': 'Electrical Wiring',
                'category': 'Electrical Services',
                'description': 'Safe electrical wiring and installation',
                'price': 125.0,
                'duration': 180,
                'location': 'Customer Location'
            }
        ]
        
        for service_data in test_services:
            service = Service(
                provider_id=test_provider_user.id,
                **service_data
            )
            db.session.add(service)
        
        db.session.commit()
        print(f'✅ {len(test_services)} test services created')
    else:
        print(f'✅ {existing_services} test services already exist')
    
    print('\n📋 Test Data Summary:')
    print(f'   Provider Email: provider@test.com')
    print(f'   Provider Password: password123')
    print(f'   Provider ID: {test_provider_user.id}')
    print(f'   Provider Status: Approved')
    print(f'   Services Count: {Service.query.filter_by(provider_id=test_provider_user.id).count()}')
    print('\n🚀 Ready for testing the provider dashboard!') 