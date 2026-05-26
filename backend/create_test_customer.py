#!/usr/bin/env python3
"""
Create test customer for testing the booking system
"""

import os
import sys
sys.path.append('.')

from app import app
from models import db, User
from werkzeug.security import generate_password_hash

# Use the app's context to create test data
with app.app_context():
    print('🧪 Creating Test Customer Data')
    print('=' * 40)
    
    # Check if test customer already exists
    test_customer = User.query.filter_by(email='customer@test.com').first()
    
    if test_customer:
        print('✅ Test customer already exists')
    else:
        # Create test customer user
        test_customer = User(
            first_name='Test',
            last_name='Customer',
            username='test.customer',
            email='customer@test.com',
            phone='+1234567892',
            password=generate_password_hash('password123'),
            user_type='customer',
            is_verified=True
        )
        
        db.session.add(test_customer)
        db.session.commit()
        print('✅ Test customer created: customer@test.com / password123')
    
    print('\n📋 Test Customer Summary:')
    print(f'   Customer Email: customer@test.com')
    print(f'   Customer Password: password123')
    print(f'   Customer ID: {test_customer.id}')
    print('\n🚀 Ready for testing the booking system!') 