#!/usr/bin/env python3
"""
Test script to verify provider user exists and can login
"""

import sys
import os
from werkzeug.security import check_password_hash

# Add the backend directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import db, User

def test_provider_login():
    """Test that provider user exists and can login"""
    
    with app.app_context():
        print("Testing provider login...")
        
        # Find the provider user
        provider = User.query.filter_by(email='provider@test.com').first()
        
        if not provider:
            print("❌ Provider user not found!")
            return False
            
        print(f"✅ Provider user found:")
        print(f"   ID: {provider.id}")
        print(f"   Name: {provider.first_name} {provider.last_name}")
        print(f"   Email: {provider.email}")
        print(f"   User Type: {provider.user_type}")
        print(f"   Is Verified: {provider.is_verified}")
        
        # Test password
        if check_password_hash(provider.password, 'password123'):
            print("✅ Password verification successful")
        else:
            print("❌ Password verification failed")
            return False
            
        # Check user type
        if provider.user_type == 'provider':
            print("✅ User type is correctly set to 'provider'")
        else:
            print(f"❌ User type is '{provider.user_type}', expected 'provider'")
            return False
            
        print("\n🎉 All tests passed! Provider login should work correctly.")
        return True

if __name__ == "__main__":
    test_provider_login() 