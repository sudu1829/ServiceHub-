#!/usr/bin/env python3
"""
Add suspension columns to service_provider table
"""

import os
import sys
sys.path.append('.')

from app import app
from models import db
from sqlalchemy import text

# Use the app's context to update the database
with app.app_context():
    print('🔄 Adding Suspension Columns to Service Provider Table')
    print('=' * 55)
    
    try:
        # Add suspension columns one by one
        columns_to_add = [
            'is_suspended BOOLEAN DEFAULT FALSE',
            'suspension_start DATETIME',
            'suspension_end DATETIME',
            'suspension_reason TEXT',
            'suspended_by INTEGER'
        ]
        
        for column in columns_to_add:
            try:
                query = f'ALTER TABLE service_provider ADD COLUMN {column}'
                db.session.execute(text(query))
                print(f'✅ Added column: {column.split()[0]}')
            except Exception as e:
                if 'duplicate column name' in str(e):
                    print(f'ℹ️  Column already exists: {column.split()[0]}')
                else:
                    print(f'❌ Error adding column {column.split()[0]}: {e}')
        
        db.session.commit()
        print('\n🚀 Database schema update completed!')
        
    except Exception as e:
        print(f'❌ Error updating database schema: {e}')
        db.session.rollback() 