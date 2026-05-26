#!/usr/bin/env python3
"""
Test script specifically for provider login and redirection
"""

import requests
import json

def test_provider_redirect():
    """Test provider login and redirection specifically"""
    
    base_url = "http://localhost:5000"
    
    print("🧪 Testing Provider Login & Redirection")
    print("=" * 40)
    
    # Test provider login
    try:
        response = requests.post(
            f"{base_url}/api/login",
            json={
                'email': 'provider@test.com',
                'password': 'password123'
            },
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            user_data = data.get('user', {})
            user_type = user_data.get('user_type')
            
            print(f"✅ Provider login successful")
            print(f"   Email: provider@test.com")
            print(f"   User ID: {user_data.get('id')}")
            print(f"   User Type: {user_type}")
            print(f"   Name: {user_data.get('first_name')} {user_data.get('last_name')}")
            
            if user_type == 'provider':
                print(f"✅ Correct user type: {user_type}")
                print(f"🔄 Should redirect to: /provider-dashboard")
                
                # Test if user can access provider endpoints
                try:
                    services_response = requests.get(
                        f"{base_url}/api/provider/services?provider_id={user_data.get('id')}",
                        timeout=10
                    )
                    if services_response.status_code == 200:
                        services = services_response.json().get('services', [])
                        print(f"✅ Provider API access working - {len(services)} services found")
                    else:
                        print(f"❌ Provider API access failed - Status: {services_response.status_code}")
                except Exception as e:
                    print(f"❌ Provider API test error: {str(e)}")
                    
            else:
                print(f"❌ WRONG USER TYPE - Expected: provider, Got: {user_type}")
                print(f"❌ This user would be redirected to wrong dashboard!")
        else:
            print(f"❌ Provider login failed - Status: {response.status_code}")
            print(f"   Error: {response.json().get('error', 'Unknown error')}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed - Is the backend running on port 5000?")
    except Exception as e:
        print(f"❌ Error: {str(e)}")
    
    print(f"\n{'=' * 40}")
    print("🎯 Expected Frontend Behavior:")
    print("1. User logs in as provider@test.com")
    print("2. AuthContext.login() returns { redirectTo: '/provider-dashboard' }")
    print("3. Login component navigates to /provider-dashboard")
    print("4. ProviderDashboard.tsx loads and shows provider content")

if __name__ == "__main__":
    test_provider_redirect() 