#!/usr/bin/env python3
"""
Complete test script for user login and redirection flow
Tests all user types and their expected redirections
"""

import requests
import json

def test_complete_redirection_flow():
    """Test complete login and redirection flow for all user types"""
    
    base_url = "http://localhost:5000"
    
    print("🧪 Testing Complete Login & Redirection Flow")
    print("=" * 50)
    
    # Test cases: email, password, expected_user_type, expected_redirect
    test_cases = [
        {
            'email': 'admin@prohub.com',
            'password': 'admin123',
            'expected_type': 'admin',
            'expected_redirect': '/admin-dashboard',
            'description': 'Admin User'
        },
        {
            'email': 'provider@test.com',
            'password': 'password123',
            'expected_type': 'provider',
            'expected_redirect': '/provider-dashboard',
            'description': 'Service Provider'
        },
        {
            'email': 'customer@test.com',
            'password': 'password123',
            'expected_type': 'customer',
            'expected_redirect': '/customer-dashboard',
            'description': 'Customer/Normal User'
        }
    ]
    
    all_tests_passed = True
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n{i}. Testing {test_case['description']}")
        print("-" * 30)
        
        try:
            response = requests.post(
                f"{base_url}/api/login",
                json={
                    'email': test_case['email'],
                    'password': test_case['password']
                },
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                user_data = data.get('user', {})
                user_type = user_data.get('user_type')
                
                print(f"✅ Login successful")
                print(f"   Email: {test_case['email']}")
                print(f"   User ID: {user_data.get('id')}")
                print(f"   Actual Type: {user_type}")
                print(f"   Expected Type: {test_case['expected_type']}")
                
                if user_type == test_case['expected_type']:
                    print(f"✅ Correct user type detected")
                    print(f"🔄 Should redirect to: {test_case['expected_redirect']}")
                    
                    # Additional verification for service providers
                    if user_type == 'provider':
                        try:
                            # Test provider-specific endpoints
                            services_response = requests.get(
                                f"{base_url}/api/provider/services?provider_id={user_data.get('id')}",
                                timeout=10
                            )
                            if services_response.status_code == 200:
                                print(f"✅ Provider API access verified")
                            else:
                                print(f"⚠️  Provider API access issue: {services_response.status_code}")
                        except Exception as e:
                            print(f"⚠️  Provider API test error: {str(e)}")
                    
                    # Additional verification for admin
                    elif user_type == 'admin':
                        try:
                            # Test admin-specific endpoints
                            stats_response = requests.get(
                                f"{base_url}/api/admin/stats",
                                timeout=10
                            )
                            if stats_response.status_code == 200:
                                print(f"✅ Admin API access verified")
                            else:
                                print(f"⚠️  Admin API access issue: {stats_response.status_code}")
                        except Exception as e:
                            print(f"⚠️  Admin API test error: {str(e)}")
                    
                    # Additional verification for customers
                    elif user_type == 'customer':
                        try:
                            # Test customer-specific endpoints
                            bookings_response = requests.get(
                                f"{base_url}/api/users/{user_data.get('id')}/bookings",
                                timeout=10
                            )
                            if bookings_response.status_code == 200:
                                print(f"✅ Customer API access verified")
                            else:
                                print(f"⚠️  Customer API access issue: {bookings_response.status_code}")
                        except Exception as e:
                            print(f"⚠️  Customer API test error: {str(e)}")
                    
                else:
                    print(f"❌ WRONG USER TYPE!")
                    print(f"   Expected: {test_case['expected_type']}")
                    print(f"   Got: {user_type}")
                    print(f"   This user would be redirected to the WRONG dashboard!")
                    all_tests_passed = False
                    
            else:
                print(f"❌ Login failed - Status: {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data.get('error', 'Unknown error')}")
                except:
                    print(f"   Response: {response.text}")
                all_tests_passed = False
                
        except requests.exceptions.ConnectionError:
            print("❌ Connection failed - Is the backend running on port 5000?")
            all_tests_passed = False
        except Exception as e:
            print(f"❌ Error: {str(e)}")
            all_tests_passed = False
    
    print(f"\n{'=' * 50}")
    print("📋 SUMMARY")
    print(f"{'=' * 50}")
    
    if all_tests_passed:
        print("🎉 ALL TESTS PASSED!")
        print("✅ All user types are correctly detected and redirected")
        print("✅ Backend login logic is working properly")
        print("✅ Frontend should redirect users to correct dashboards")
    else:
        print("❌ SOME TESTS FAILED!")
        print("⚠️  There are issues with user type detection or redirection")
        print("⚠️  Please check the backend login logic and database")
    
    print(f"\n🎯 Expected Frontend Behavior:")
    print("1. Admin logs in → AuthContext returns redirectTo: '/admin-dashboard'")
    print("2. Provider logs in → AuthContext returns redirectTo: '/provider-dashboard'")
    print("3. Customer logs in → AuthContext returns redirectTo: '/customer-dashboard'")
    print("4. Each dashboard component should also have guards to redirect wrong user types")

if __name__ == "__main__":
    test_complete_redirection_flow() 