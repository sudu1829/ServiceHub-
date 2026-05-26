#!/usr/bin/env python3
"""
Script to manually verify test users for testing login flow
"""

from app import app
from models import db, User

def verify_test_users():
    """Verify test users so we can test login"""
    
    with app.app_context():
        print("🔧 Verifying test users...")
        
        # Find recent test users
        test_emails = [
            'john.customer',
            'jane.provider'
        ]
        
        for email_prefix in test_emails:
            # Find users with this email prefix
            users = User.query.filter(User.email.like(f'{email_prefix}%@test.com')).all()
            
            for user in users:
                if not user.is_verified:
                    user.is_verified = True
                    print(f"✅ Verified user: {user.email} (type: {user.user_type})")
                else:
                    print(f"ℹ️  Already verified: {user.email} (type: {user.user_type})")
        
        db.session.commit()
        print("✅ All test users verified!")

if __name__ == "__main__":
    verify_test_users() 