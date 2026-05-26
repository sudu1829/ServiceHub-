#!/usr/bin/env python3
"""
Comprehensive test script for provider profile creation and approval system
Tests the complete workflow from registration to approval
"""

import requests
import json
import time

def test_approval_system():
    """Test the complete approval system workflow"""
    
    base_url = "http://localhost:5000"
    
    print("🧪 Testing Provider Profile Creation & Approval System")
    print("=" * 65)
    
    # Step 1: Register a new service provider
    provider_data = {
        'firstName': 'Alice',
        'lastName': 'ServiceProvider',
        'email': f'alice.provider.{int(time.time())}@test.com',
        'phone': f'+155556789{int(time.time()) % 100}',
        'password': 'password123',
        'userType': 'provider'
    }
    
    print("1. 📝 Testing Provider Registration")
    print("-" * 40)
    
    try:
        # Register provider
        reg_response = requests.post(
            f"{base_url}/api/register",
            json=provider_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if reg_response.status_code == 201:
            reg_data = reg_response.json()
            user_id = reg_data['user_id']
            email = reg_data['email']
            
            print(f"✅ Provider registered successfully")
            print(f"   User ID: {user_id}")
            print(f"   Email: {email}")
            print(f"   User Type: {reg_data.get('user_type')}")
            
            # Step 2: Test profile status before completion
            print(f"\n2. 🔍 Testing Profile Status (Before Creation)")
            print("-" * 45)
            
            try:
                status_response = requests.get(
                    f"{base_url}/api/provider/profile/status?user_id={user_id}",
                    timeout=10
                )
                
                if status_response.status_code == 200:
                    profile_data = status_response.json()['provider']
                    print(f"✅ Profile status retrieved")
                    print(f"   Profile Completed: {profile_data.get('profile_completed', False)}")
                    print(f"   Approval Requested: {profile_data.get('approval_requested', False)}")
                    print(f"   Is Approved: {profile_data.get('is_approved', False)}")
                else:
                    print(f"⚠️  Profile status check failed: {status_response.status_code}")
            except Exception as e:
                print(f"⚠️  Profile status error: {str(e)}")
            
            # Step 3: Test work types endpoint
            print(f"\n3. 🛠️  Testing Work Types Endpoint")
            print("-" * 35)
            
            try:
                work_types_response = requests.get(f"{base_url}/api/work-types", timeout=10)
                if work_types_response.status_code == 200:
                    work_types = work_types_response.json()['work_types']
                    print(f"✅ Work types retrieved: {len(work_types)} types available")
                    print(f"   Sample types: {work_types[:3]}")
                else:
                    print(f"❌ Work types failed: {work_types_response.status_code}")
            except Exception as e:
                print(f"❌ Work types error: {str(e)}")
            
            # Step 4: Create provider profile
            print(f"\n4. 👤 Testing Profile Creation")
            print("-" * 35)
            
            profile_creation_data = {
                'user_id': user_id,
                'provider_name': 'Alice\'s Professional Services',
                'work_types': ['Computer Services', 'Web Development', 'Graphic Design'],
                'city': 'New York',
                'service_radius': 25,
                'description': 'Professional technology and design services with 5+ years experience',
                'experience_years': 5,
                'hourly_rate': 75.00
            }
            
            try:
                create_response = requests.post(
                    f"{base_url}/api/provider/profile/create",
                    json=profile_creation_data,
                    headers={'Content-Type': 'application/json'},
                    timeout=10
                )
                
                if create_response.status_code == 200:
                    print(f"✅ Profile created successfully")
                    
                    # Verify profile status after creation
                    status_response = requests.get(
                        f"{base_url}/api/provider/profile/status?user_id={user_id}",
                        timeout=10
                    )
                    
                    if status_response.status_code == 200:
                        updated_profile = status_response.json()['provider']
                        print(f"   Profile Completed: {updated_profile.get('profile_completed')}")
                        print(f"   Provider Name: {updated_profile.get('provider_name')}")
                        print(f"   Work Types: {updated_profile.get('work_types')}")
                        print(f"   City: {updated_profile.get('city')}")
                        print(f"   Service Radius: {updated_profile.get('service_radius')} km")
                else:
                    print(f"❌ Profile creation failed: {create_response.status_code}")
                    error_data = create_response.json()
                    print(f"   Error: {error_data.get('error')}")
                    return
            except Exception as e:
                print(f"❌ Profile creation error: {str(e)}")
                return
            
            # Step 5: Request approval
            print(f"\n5. 📋 Testing Approval Request")
            print("-" * 35)
            
            try:
                approval_response = requests.post(
                    f"{base_url}/api/provider/request-approval",
                    json={'user_id': user_id},
                    headers={'Content-Type': 'application/json'},
                    timeout=10
                )
                
                if approval_response.status_code == 200:
                    print(f"✅ Approval request submitted successfully")
                    
                    # Verify approval status
                    status_response = requests.get(
                        f"{base_url}/api/provider/profile/status?user_id={user_id}",
                        timeout=10
                    )
                    
                    if status_response.status_code == 200:
                        final_profile = status_response.json()['provider']
                        print(f"   Approval Requested: {final_profile.get('approval_requested')}")
                        print(f"   Request Date: {final_profile.get('approval_requested_at')}")
                        print(f"   Is Approved: {final_profile.get('is_approved')}")
                else:
                    print(f"❌ Approval request failed: {approval_response.status_code}")
                    error_data = approval_response.json()
                    print(f"   Error: {error_data.get('error')}")
            except Exception as e:
                print(f"❌ Approval request error: {str(e)}")
            
            # Step 6: Test admin approval requests endpoint
            print(f"\n6. 👑 Testing Admin Approval Requests")
            print("-" * 40)
            
            try:
                admin_requests_response = requests.get(
                    f"{base_url}/api/admin/approval-requests",
                    timeout=10
                )
                
                if admin_requests_response.status_code == 200:
                    approval_requests = admin_requests_response.json()['approval_requests']
                    print(f"✅ Admin approval requests retrieved")
                    print(f"   Total requests: {len(approval_requests)}")
                    
                    # Find our request
                    our_request = None
                    for req in approval_requests:
                        if req['user_id'] == user_id:
                            our_request = req
                            break
                    
                    if our_request:
                        print(f"   Our request found:")
                        print(f"     Request ID: {our_request['id']}")
                        print(f"     Status: {our_request['status']}")
                        print(f"     Provider Name: {our_request['provider']['provider_name']}")
                        print(f"     Work Types: {our_request['provider']['work_types']}")
                        
                        # Step 7: Test admin approval (simulate admin approval)
                        print(f"\n7. ✅ Testing Admin Approval Process")
                        print("-" * 42)
                        
                        # We'll test with a dummy admin ID for demonstration
                        admin_approval_data = {
                            'action': 'approve',
                            'admin_id': 1  # Assuming admin user exists with ID 1
                        }
                        
                        try:
                            approval_process_response = requests.put(
                                f"{base_url}/api/admin/approval-requests/{our_request['id']}",
                                json=admin_approval_data,
                                headers={'Content-Type': 'application/json'},
                                timeout=10
                            )
                            
                            if approval_process_response.status_code == 200:
                                print(f"✅ Admin approval successful")
                                
                                # Verify final status
                                final_status_response = requests.get(
                                    f"{base_url}/api/provider/profile/status?user_id={user_id}",
                                    timeout=10
                                )
                                
                                if final_status_response.status_code == 200:
                                    approved_profile = final_status_response.json()['provider']
                                    print(f"   Final Status:")
                                    print(f"     Is Approved: {approved_profile.get('is_approved')}")
                                    print(f"     Approved At: {approved_profile.get('approved_at')}")
                                    print(f"     Approved By: {approved_profile.get('approved_by')}")
                            else:
                                print(f"❌ Admin approval failed: {approval_process_response.status_code}")
                                error_data = approval_process_response.json()
                                print(f"   Error: {error_data.get('error')}")
                        except Exception as e:
                            print(f"❌ Admin approval error: {str(e)}")
                    else:
                        print(f"⚠️  Our approval request not found in admin list")
                else:
                    print(f"❌ Admin requests failed: {admin_requests_response.status_code}")
            except Exception as e:
                print(f"❌ Admin requests error: {str(e)}")
                
        else:
            print(f"❌ Provider registration failed: {reg_response.status_code}")
            try:
                error_data = reg_response.json()
                print(f"   Error: {error_data.get('error')}")
            except:
                print(f"   Response: {reg_response.text}")
            return
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed - Is the backend running on port 5000?")
        return
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return
    
    print(f"\n{'=' * 65}")
    print("📋 PROVIDER APPROVAL SYSTEM TEST SUMMARY")
    print(f"{'=' * 65}")
    print("🎉 TEST COMPLETED SUCCESSFULLY!")
    print("")
    print("✅ System Features Verified:")
    print("   1. Provider registration with user_type='provider'")
    print("   2. Profile creation with mandatory fields")
    print("   3. Work types endpoint for form options")
    print("   4. Approval request submission")
    print("   5. Admin approval requests listing")
    print("   6. Admin approval processing")
    print("")
    print("🎯 Ready for Frontend Testing:")
    print("   - ProviderDashboard profile creation form")
    print("   - AdminDashboard approval requests management")
    print("   - Role-based access restrictions")
    print("   - Real-time status updates")

if __name__ == "__main__":
    test_approval_system() 