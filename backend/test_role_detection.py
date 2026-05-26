#!/usr/bin/env python3
"""
Test script to verify role detection and redirection works correctly
"""

import requests
import json

def test_role_detection():
    """Test role detection for existing users"""
    
    base_url = "http://localhost:5000"
    
    print("🧪 Testing Role Detection & Redirection")
    print("=" * 50)
    
    # Test existing users
    test_users = [
        {
            'email': 'customer@test.com',
            'password': 'password123',
            'expected_type': 'customer',
            'expected_redirect': '/customer-dashboard',
            'description': 'Existing Customer'
        },
        {
            'email': 'provider@test.com', 
            'password': 'password123',
            'expected_type': 'provider',
            'expected_redirect': '/provider-dashboard',
            'description': 'Existing Service Provider'
        },
        {
            'email': 'admin@prohub.com',
            'password': 'admin123',
            'expected_type': 'admin',
            'expected_redirect': '/admin-dashboard',
            'description': 'Admin User'
        }
    ]
    
    all_tests_passed = True
    
    for i, user in enumerate(test_users, 1):
        print(f"\n{i}. Testing {user['description']}")
        print("-" * 30)
        
        try:
            # Test login
            response = requests.post(
                f"{base_url}/api/login",
                json={'email': user['email'], 'password': user['password']},
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                user_data = data.get('user', {})
                actual_type = user_data.get('user_type')
                
                print(f"✅ Login successful")
                print(f"   Email: {user['email']}")
                print(f"   User ID: {user_data.get('id')}")
                print(f"   Actual Type: {actual_type}")
                print(f"   Expected Type: {user['expected_type']}")
                print(f"   Should redirect to: {user['expected_redirect']}")
                
                if actual_type == user['expected_type']:
                    print(f"✅ Correct user type detected")
                    
                    # Test role-specific API access
                    if actual_type == 'provider':
                        # Check if ServiceProvider record exists
                        try:
                            provider_response = requests.get(
                                f"{base_url}/api/provider/services?provider_id={user_data.get('id')}",
                                timeout=10
                            )
                            if provider_response.status_code == 200:
                                print(f"✅ ServiceProvider record exists - Provider API accessible")
                            else:
                                print(f"⚠️  Provider API issue: {provider_response.status_code}")
                                print(f"   This suggests ServiceProvider record may be missing")
                        except Exception as e:
                            print(f"⚠️  Provider API test error: {str(e)}")
                    
                    elif actual_type == 'customer':
                        # Test customer API access
                        try:
                            customer_response = requests.get(
                                f"{base_url}/api/users/{user_data.get('id')}/bookings",
                                timeout=10
                            )
                            if customer_response.status_code == 200:
                                print(f"✅ Customer API accessible")
                            else:
                                print(f"⚠️  Customer API issue: {customer_response.status_code}")
                        except Exception as e:
                            print(f"⚠️  Customer API test error: {str(e)}")
                    
                    elif actual_type == 'admin':
                        # Test admin API access
                        try:
                            admin_response = requests.get(
                                f"{base_url}/api/admin/stats",
                                timeout=10
                            )
                            if admin_response.status_code == 200:
                                print(f"✅ Admin API accessible")
                            else:
                                print(f"⚠️  Admin API issue: {admin_response.status_code}")
                        except Exception as e:
                            print(f"⚠️  Admin API test error: {str(e)}")
                
                else:
                    print(f"❌ WRONG USER TYPE DETECTED!")
                    print(f"   Expected: {user['expected_type']}")
                    print(f"   Got: {actual_type}")
                    print(f"   This user would be redirected to the WRONG dashboard!")
                    all_tests_passed = False
                    
                    # If it's supposed to be a provider, check ServiceProvider table
                    if user['expected_type'] == 'provider':
                        print(f"   Checking if ServiceProvider record exists...")
                        try:
                            provider_response = requests.get(
                                f"{base_url}/api/provider/services?provider_id={user_data.get('id')}",
                                timeout=10
                            )
                            if provider_response.status_code == 200:
                                print(f"   ServiceProvider record EXISTS but user_type is wrong!")
                            else:
                                print(f"   ServiceProvider record MISSING - this is the issue!")
                        except Exception as e:
                            print(f"   Error checking ServiceProvider record: {str(e)}")
                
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
    print("📋 ROLE DETECTION SUMMARY")
    print(f"{'=' * 50}")
    
    if all_tests_passed:
        print("🎉 ALL TESTS PASSED!")
        print("✅ All user types are correctly detected")
        print("✅ Login logic is working properly")
        print("✅ Frontend redirection should work correctly")
    else:
        print("❌ SOME TESTS FAILED!")
        print("⚠️  There are issues with user type detection")
        print("⚠️  Service providers may be missing ServiceProvider records")
        print("⚠️  Check the backend database and login logic")
    
    print(f"\n🎯 Expected Frontend Behavior:")
    print("1. Customer logs in → AuthContext redirects to /customer-dashboard")
    print("2. Provider logs in → AuthContext redirects to /provider-dashboard") 
    print("3. Admin logs in → AuthContext redirects to /admin-dashboard")

def test_registration_api():
    """Test that the registration API properly handles userType"""
    
    base_url = "http://localhost:5000"
    
    print(f"\n🔧 Testing Registration API")
    print("-" * 30)
    
    # Test registration with userType
    test_data = {
        'firstName': 'Test',
        'lastName': 'Provider',
        'email': f'test.provider.{int(__import__("time").time())}@test.com',
        'phone': f'+1999999{int(__import__("time").time()) % 1000}',
        'password': 'password123',
        'userType': 'provider'
    }
    
    try:
        response = requests.post(
            f"{base_url}/api/register",
            json=test_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 201:
            data = response.json()
            print(f"✅ Registration API works correctly")
            print(f"   Email: {data.get('email')}")
            print(f"   User Type: {data.get('user_type')}")
            
            if data.get('user_type') == 'provider':
                print(f"✅ userType parameter correctly processed")
            else:
                print(f"❌ userType not processed correctly")
        else:
            print(f"❌ Registration failed: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {error_data.get('error')}")
            except:
                print(f"   Response: {response.text}")
                
    except Exception as e:
        print(f"❌ Registration test error: {str(e)}")

if __name__ == "__main__":
    test_role_detection()
    test_registration_api() 