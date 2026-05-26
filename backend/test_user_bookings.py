#!/usr/bin/env python3
"""
Test script to verify user bookings API endpoint
"""

import requests
import json

def test_user_bookings():
    """Test the user bookings API endpoint"""
    
    base_url = "http://localhost:5000"
    
    print("🧪 Testing User Bookings API")
    print("=" * 30)
    
    # Test customer user bookings (user ID 2 based on our seed data)
    try:
        response = requests.get(f"{base_url}/api/users/2/bookings", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            bookings = data.get('bookings', [])
            print(f"✅ User bookings API working")
            print(f"   Found {len(bookings)} bookings for customer")
            
            if bookings:
                print("\n📋 Sample booking:")
                booking = bookings[0]
                print(f"   Service: {booking.get('service_name', 'N/A')}")
                print(f"   Status: {booking.get('status', 'N/A')}")
                print(f"   Date: {booking.get('formatted_date', 'N/A')}")
                print(f"   Provider: {booking.get('provider_name', 'N/A')}")
        else:
            print(f"❌ User bookings API failed - Status: {response.status_code}")
            print(f"   Error: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Connection failed - Is the backend running on port 5000?")
    except Exception as e:
        print(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    test_user_bookings() 