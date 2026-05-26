#!/usr/bin/env python3
"""
Update database schema to add provider suspension fields
"""

import os
import sys
sys.path.append('.')

from app import app
from models import db
from sqlalchemy import text

# Use the app's context to update the database
with app.app_context():
    print('🔄 Updating Database Schema for Provider Suspension')
    print('=' * 55)
    
    try:
        # Add the new columns to the service_provider table
        db.session.execute(text('''
            ALTER TABLE service_provider 
            ADD COLUMN is_suspended BOOLEAN DEFAULT FALSE
        '''))
        
        db.session.execute(text('''
            ALTER TABLE service_provider 
            ADD COLUMN suspension_start DATETIME
        '''))
        
        db.session.execute(text('''
            ALTER TABLE service_provider 
            ADD COLUMN suspension_end DATETIME
        '''))
        
        db.session.execute(text('''
            ALTER TABLE service_provider 
            ADD COLUMN suspension_reason TEXT
        '''))
        
        db.session.execute(text('''
            ALTER TABLE service_provider 
            ADD COLUMN suspended_by INTEGER
        '''))
        
        db.session.commit()
        
        print('✅ Successfully updated database schema')
        print('✅ Added suspension fields to service_provider table:')
        print('   • is_suspended (BOOLEAN)')
        print('   • suspension_start (DATETIME)')
        print('   • suspension_end (DATETIME)')
        print('   • suspension_reason (TEXT)')
        print('   • suspended_by (INTEGER)')
        
    except Exception as e:
        print(f'❌ Error updating database schema: {str(e)}')
        print('Note: Columns may already exist, which is normal.')
        db.session.rollback()
    
    print('\n🚀 Database schema update completed!') 