#!/usr/bin/env python3
"""
Seed script to populate the database with test data
"""

import sys
import os
from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash

# Add the backend directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import db, User, Service, Task

def seed_database():
    """Seed the database with test data"""
    
    with app.app_context():
        print("Seeding database with test data...")
        
        # Clear existing data
        print("Clearing existing data...")
        Task.query.delete()
        Service.query.delete()
        # Don't delete all users, just check if test users exist
        
        # 1. Create Admin User (if doesn't exist)
        admin_user = User.query.filter_by(email='admin@prohub.com').first()
        if not admin_user:
            admin_user = User(
                first_name='Admin',
                last_name='User',
                username='admin',
                email='admin@prohub.com',
                phone='+1 (555) 999-0000',
                password=generate_password_hash('admin123'),
                is_verified=True,
                user_type='admin'
            )
            db.session.add(admin_user)
            print("✅ Created admin user")
        else:
            print("✅ Admin user already exists")
        
        # 2. Create Service Provider User (if doesn't exist)
        provider_user = User.query.filter_by(email='provider@test.com').first()
        if not provider_user:
            provider_user = User(
                first_name='John',
                last_name='Provider',
                username='john.provider',
                email='provider@test.com',
                phone='+1 (555) 123-4567',
                password=generate_password_hash('password123'),
                is_verified=True,
                user_type='provider'
            )
            db.session.add(provider_user)
            print("✅ Created service provider user")
        else:
            print("✅ Service provider user already exists")
        
        # 3. Create Regular Customer User (if doesn't exist)
        customer_user = User.query.filter_by(email='customer@test.com').first()
        if not customer_user:
            customer_user = User(
                first_name='Jane',
                last_name='Customer',
                username='jane.customer',
                email='customer@test.com',
                phone='+1 (555) 987-6543',
                password=generate_password_hash('password123'),
                is_verified=True,
                user_type='customer'
            )
            db.session.add(customer_user)
            print("✅ Created customer user")
        else:
            print("✅ Customer user already exists")

        # Commit users first
        db.session.commit()
        
        # Get the provider user ID for services
        provider_user = User.query.filter_by(email='provider@test.com').first()
        customer_user = User.query.filter_by(email='customer@test.com').first()
        
        # 4. Create Sample Services
        services_data = [
            {
                'name': 'Professional Plumbing Services',
                'category': 'Plumbing',
                'description': 'Expert plumbing services including pipe repair, installation, and emergency fixes. Available 24/7 for urgent repairs.',
                'price': 75.0,
                'duration': 90,
                'location': 'Downtown Area',
                'image_url': 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=400&auto=format&fit=crop',
            },
            {
                'name': 'Electrical Installation & Repair',
                'category': 'Electrical',
                'description': 'Licensed electrician providing comprehensive electrical services for residential and commercial properties.',
                'price': 85.0,
                'duration': 120,
                'location': 'City Center',
                'image_url': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=400&auto=format&fit=crop',
            },
            {
                'name': 'House Cleaning Service',
                'category': 'Cleaning',
                'description': 'Professional house cleaning service using eco-friendly products. Deep cleaning and regular maintenance available.',
                'price': 120.0,
                'duration': 180,
                'location': 'Residential Areas',
                'image_url': 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?q=80&w=400&auto=format&fit=crop',
            },
            {
                'name': 'Garden Maintenance',
                'category': 'Gardening',
                'description': 'Complete garden care including lawn mowing, tree trimming, and landscape design. Seasonal maintenance packages available.',
                'price': 65.0,
                'duration': 150,
                'location': 'Suburban Areas',
                'image_url': 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?q=80&w=400&auto=format&fit=crop',
            },
            {
                'name': 'Computer Repair & Setup',
                'category': 'Tech Support',
                'description': 'Professional computer repair, software installation, and tech support services. On-site and remote assistance available.',
                'price': 90.0,
                'duration': 60,
                'location': 'All Areas',
                'image_url': 'https://images.unsplash.com/photo-1563206767-5b18f218e8de?q=80&w=400&auto=format&fit=crop',
            }
        ]
        
        for service_data in services_data:
            # Check if service already exists
            existing_service = Service.query.filter_by(
                name=service_data['name'],
                provider_id=provider_user.id
            ).first()
            
            if not existing_service:
                service = Service(
                    provider_id=provider_user.id,
                    **service_data
                )
                db.session.add(service)
        
        # Commit services
        db.session.commit()
        print("✅ Created sample services")
        
        # 5. Create Sample Bookings
        services = Service.query.filter_by(provider_id=provider_user.id).all()
        
        if services and customer_user:
            booking_data = [
                {
                    'service': services[0],  # Plumbing
                    'status': 'pending',
                    'days_offset': 2,
                    'description': 'Fix leaking kitchen faucet'
                },
                {
                    'service': services[1],  # Electrical
                    'status': 'confirmed',
                    'days_offset': 5,
                    'description': 'Install new ceiling fan in bedroom'
                },
                {
                    'service': services[2],  # Cleaning
                    'status': 'completed',
                    'days_offset': -3,
                    'description': 'Deep cleaning before party'
                },
                {
                    'service': services[0],  # Plumbing again
                    'status': 'completed',
                    'days_offset': -7,
                    'description': 'Bathroom pipe repair'
                },
                {
                    'service': services[3],  # Gardening
                    'status': 'cancelled',
                    'days_offset': -1,
                    'description': 'Weekly garden maintenance'
                }
            ]
            
            for booking in booking_data:
                # Check if booking already exists
                existing_booking = Task.query.filter_by(
                    user_id=customer_user.id,
                    service_id=booking['service'].id,
                    title=f"Booking for {booking['service'].name}"
                ).first()
                
                if not existing_booking:
                    due_date = datetime.now() + timedelta(days=booking['days_offset'])
                    
                    task = Task(
                        title=f"Booking for {booking['service'].name}",
                        description=booking['description'],
                        user_id=customer_user.id,
                        service_id=booking['service'].id,
                        due_date=due_date,
                        status=booking['status'],
                        completed=(booking['status'] == 'completed')
                    )
                    db.session.add(task)
            
            # Commit bookings
            db.session.commit()
            print("✅ Created sample bookings")
        
        print("\n🎉 Database seeded successfully!")
        print("\nTest User Credentials:")
        print("📧 Admin Login:")
        print("   Email: admin@prohub.com")
        print("   Password: admin123")
        print("   Type: admin")
        print("\n🔧 Service Provider Login:")
        print("   Email: provider@test.com")
        print("   Password: password123")
        print("   Type: provider")
        print("\n👤 Customer Login:")
        print("   Email: customer@test.com")
        print("   Password: password123")
        print("   Type: customer")

if __name__ == "__main__":
    seed_database() 