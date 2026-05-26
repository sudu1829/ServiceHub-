from flask import Blueprint, request, jsonify
from models import db, ServiceCategory

service_category_bp = Blueprint('service_category', __name__)

@service_category_bp.route('/api/service-categories', methods=['GET'])
def get_service_categories():
    """Get all service categories"""
    try:
        categories = ServiceCategory.query.order_by(ServiceCategory.name).all()
        return jsonify([category.to_dict() for category in categories]), 200
    except Exception as e:
        print(f"Error fetching service categories: {str(e)}")
        return jsonify({'error': 'Failed to fetch service categories'}), 500

@service_category_bp.route('/api/service-categories', methods=['POST'])
def create_service_category():
    """Create a new service category (admin only)"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('name'):
            return jsonify({'error': 'Category name is required'}), 400
            
        # Check if category already exists
        existing_category = ServiceCategory.query.filter_by(name=data['name']).first()
        if existing_category:
            return jsonify({'error': 'Category already exists'}), 400
            
        # Create new category
        category = ServiceCategory(
            name=data['name'],
            description=data.get('description', '')
        )
        
        db.session.add(category)
        db.session.commit()
        
        return jsonify({
            'message': 'Service category created successfully',
            'category': category.to_dict()
        }), 201
        
    except Exception as e:
        print(f"Error creating service category: {str(e)}")
        db.session.rollback()
        return jsonify({'error': 'Failed to create service category'}), 500

@service_category_bp.route('/api/service-categories/<int:category_id>', methods=['PUT'])
def update_service_category(category_id):
    """Update a service category (admin only)"""
    try:
        data = request.get_json()
        category = ServiceCategory.query.get(category_id)
        
        if not category:
            return jsonify({'error': 'Category not found'}), 404
            
        # Update fields if provided
        if 'name' in data:
            # Check if new name already exists for another category
            existing = ServiceCategory.query.filter(
                ServiceCategory.name == data['name'],
                ServiceCategory.id != category_id
            ).first()
            if existing:
                return jsonify({'error': 'Category name already exists'}), 400
            category.name = data['name']
            
        if 'description' in data:
            category.description = data['description']
            
        db.session.commit()
        
        return jsonify({
            'message': 'Service category updated successfully',
            'category': category.to_dict()
        }), 200
        
    except Exception as e:
        print(f"Error updating service category: {str(e)}")
        db.session.rollback()
        return jsonify({'error': 'Failed to update service category'}), 500

@service_category_bp.route('/api/service-categories/<int:category_id>', methods=['DELETE'])
def delete_service_category(category_id):
    """Delete a service category (admin only)"""
    try:
        category = ServiceCategory.query.get(category_id)
        
        if not category:
            return jsonify({'error': 'Category not found'}), 404
            
        db.session.delete(category)
        db.session.commit()
        
        return jsonify({
            'message': 'Service category deleted successfully'
        }), 200
        
    except Exception as e:
        print(f"Error deleting service category: {str(e)}")
        db.session.rollback()
        return jsonify({'error': 'Failed to delete service category'}), 500 