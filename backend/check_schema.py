#!/usr/bin/env python3
"""
Check database schema for provider suspension fields
"""

import os
import sys
sys.path.append('.')

from app import app
from models import db
from sqlalchemy import text

# Use the app's context to check the database
with app.app_context():
    print('🔍 Checking Database Schema for Provider Suspension')
    print('=' * 55)
    
    try:
        # Check service_provider table columns
        result = db.session.execute(text('PRAGMA table_info(service_provider)')).fetchall()
        
        print('Service Provider table columns:')
        for col in result:
            print(f'  {col[1]} ({col[2]})')
        
        # Check if suspension columns exist
        suspension_cols = ['is_suspended', 'suspension_start', 'suspension_end', 'suspension_reason', 'suspended_by']
        existing_cols = [col[1] for col in result]
        
        print('\nSuspension column status:')
        for col in suspension_cols:
            status = '✅' if col in existing_cols else '❌'
            print(f'  {status} {col}')
        
        print('\n✅ Schema check completed!')
        
    except Exception as e:
        print(f'❌ Error checking schema: {e}') 