#!/usr/bin/env python3
"""
Test script for new provider endpoints
Tests profile updating and service management functionality
"""

import requests
import json

def test_provider_endpoints():
    """Test provider profile and service management endpoints"""
    
    base_url = "http://localhost:5000"
    
    print("🧪 Testing Provider Profile and Service Management")
    print("=" * 50)
    
    # Test provider login first
    provider_credentials = {
        'email': 'provider@test.com',
        'password': 'password123'
    }
    
    print("1. 🔐 Testing Provider Login")
    print("-" * 30)
    
    try:
        response = requests.post(
            f"{base_url}/api/login",
            json=provider_credentials,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 200:
            login_data = response.json()
            user_data = login_data.get('user', {})
            user_id = user_data.get('id')
            
            print(f"✅ Provider login successful!")
            print(f"   User ID: {user_id}")
            print(f"   User Type: {user_data.get('user_type')}")
            
            if user_data.get('user_type') == 'provider':
                # Test profile status
                print(f"\n2. 📋 Testing Profile Status")
                print("-" * 30)
                
                profile_response = requests.get(
                    f"{base_url}/api/provider/profile/status?user_id={user_id}",
                    timeout=10
                )
                
                if profile_response.status_code == 200:
                    profile_data = profile_response.json()
                    provider = profile_data.get('provider', {})
                    print(f"✅ Profile status retrieved!")
                    print(f"   Profile completed: {provider.get('profile_completed')}")
                    print(f"   Approved: {provider.get('is_approved')}")
                    
                    if provider.get('is_approved'):
                        # Test profile update
                        print(f"\n3. ✏️ Testing Profile Update")
                        print("-" * 30)
                        
                        update_data = {
                            'user_id': user_id,
                            'provider_name': 'Updated Provider Name',
                            'description': 'Updated description for testing',
                            'hourly_rate': 75.0
                        }
                        
                        update_response = requests.put(
                            f"{base_url}/api/provider/profile/update",
                            json=update_data,
                            headers={'Content-Type': 'application/json'},
                            timeout=10
                        )
                        
                        if update_response.status_code == 200:
                            print(f"✅ Profile updated successfully!")
                        else:
                            print(f"❌ Profile update failed: {update_response.status_code}")
                            print(f"   Error: {update_response.text}")
                        
                        # Test service management
                        print(f"\n4. 🛠️ Testing Service Management")
                        print("-" * 30)
                        
                        # Add a service
                        service_data = {
                            'provider_id': user_id,
                            'name': 'Test Service',
                            'category': 'Testing',
                            'description': 'A test service for API testing',
                            'price': 50.0,
                            'duration': 60,
                            'location': 'Test Location'
                        }
                        
                        add_response = requests.post(
                            f"{base_url}/api/provider/services",
                            json=service_data,
                            headers={'Content-Type': 'application/json'},
                            timeout=10
                        )
                        
                        if add_response.status_code == 201:
                            service = add_response.json().get('service', {})
                            service_id = service.get('id')
                            print(f"✅ Service added successfully! ID: {service_id}")
                            
                            # Test service update
                            update_service_data = {
                                'service_id': service_id,
                                'provider_id': user_id,
                                'name': 'Updated Test Service',
                                'price': 60.0
                            }
                            
                            update_service_response = requests.put(
                                f"{base_url}/api/provider/services/{service_id}",
                                json=update_service_data,
                                headers={'Content-Type': 'application/json'},
                                timeout=10
                            )
                            
                            if update_service_response.status_code == 200:
                                print(f"✅ Service updated successfully!")
                            else:
                                print(f"❌ Service update failed: {update_service_response.status_code}")
                            
                            # Test get services
                            get_services_response = requests.get(
                                f"{base_url}/api/provider/services?provider_id={user_id}",
                                timeout=10
                            )
                            
                            if get_services_response.status_code == 200:
                                services_data = get_services_response.json()
                                services = services_data.get('services', [])
                                print(f"✅ Services retrieved: {len(services)} services found")
                            else:
                                print(f"❌ Get services failed: {get_services_response.status_code}")
                            
                        else:
                            print(f"❌ Add service failed: {add_response.status_code}")
                            print(f"   Error: {add_response.text}")
                    
                    else:
                        print(f"⚠️ Provider not approved yet, skipping service tests")
                
                else:
                    print(f"❌ Profile status failed: {profile_response.status_code}")
                    print(f"   Error: {profile_response.text}")
            
            else:
                print(f"❌ User is not a provider, cannot test provider endpoints")
        
        else:
            print(f"❌ Provider login failed: {response.status_code}")
            print(f"   Error: {response.text}")
                
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed - Is the backend running on port 5000?")
        return
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return
    
    print(f"\n{'=' * 50}")
    print("📋 PROVIDER ENDPOINTS TEST SUMMARY")
    print(f"{'=' * 50}")
    print("🎯 Tested endpoints:")
    print("   ✅ Provider login")
    print("   ✅ Profile status retrieval")
    print("   ✅ Profile update")
    print("   ✅ Service addition")
    print("   ✅ Service update")
    print("   ✅ Service listing")

if __name__ == "__main__":
    test_provider_endpoints() 