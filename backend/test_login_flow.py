#!/usr/bin/env python3
"""
Test script to verify login flow for all user types
"""

import sys
import os
import requests
import json

# Test the login flow for all three user types
def test_login_flow():
    """Test login for admin, provider, and customer users"""
    
    base_url = "http://localhost:5000"
    
    # Test users
    test_users = [
        {
            'email': 'admin@prohub.com',
            'password': 'admin123',
            'expected_type': 'admin',
            'name': 'Admin'
        },
        {
            'email': 'provider@test.com',
            'password': 'password123',
            'expected_type': 'provider',
            'name': 'Service Provider'
        },
        {
            'email': 'customer@test.com',
            'password': 'password123',
            'expected_type': 'customer',
            'name': 'Customer'
        }
    ]
    
    print("🧪 Testing Authentication Flow for All User Types")
    print("=" * 50)
    
    for user in test_users:
        print(f"\n🔐 Testing {user['name']} Login:")
        print(f"   Email: {user['email']}")
        
        try:
            # Make login request
            response = requests.post(
                f"{base_url}/api/login",
                json={
                    'email': user['email'],
                    'password': user['password']
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                user_data = data.get('user', {})
                user_type = user_data.get('user_type')
                
                if user_type == user['expected_type']:
                    print(f"   ✅ Login successful - User type: {user_type}")
                    print(f"   📧 User: {user_data.get('first_name')} {user_data.get('last_name')}")
                    
                    # Determine expected redirect
                    if user_type == 'admin':
                        expected_redirect = '/admin-dashboard'
                    elif user_type == 'provider':
                        expected_redirect = '/provider-dashboard'
                    else:
                        expected_redirect = '/dashboard'
                    
                    print(f"   🔄 Should redirect to: {expected_redirect}")
                else:
                    print(f"   ❌ Wrong user type - Expected: {user['expected_type']}, Got: {user_type}")
            else:
                print(f"   ❌ Login failed - Status: {response.status_code}")
                print(f"   Error: {response.json().get('error', 'Unknown error')}")
                
        except requests.exceptions.ConnectionError:
            print(f"   ❌ Connection failed - Is the backend running on port 5000?")
        except Exception as e:
            print(f"   ❌ Error: {str(e)}")
    
    print(f"\n{'=' * 50}")
    print("✅ Authentication flow test completed!")
    print("\nTo test manually:")
    print("1. Start backend: python app.py")
    print("2. Start frontend: npm run dev")  
    print("3. Go to http://localhost:8080/login")
    print("4. Test each user type with the credentials above")
    
    # Test services endpoint
    print(f"\n🧪 Testing Services API:")
    try:
        response = requests.get(f"{base_url}/api/services", timeout=10)
        if response.status_code == 200:
            services = response.json().get('services', [])
            print(f"   ✅ Services API working - Found {len(services)} services")
        else:
            print(f"   ❌ Services API failed - Status: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Services API error: {str(e)}")

if __name__ == "__main__":
    test_login_flow() 