from flask import Blueprint, request, jsonify
from models import db, Service, User
import os
import uuid
from werkzeug.utils import secure_filename
from datetime import datetime

service_bp = Blueprint('service', __name__)

# Configure upload folder for service images
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads', 'services')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
    
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@service_bp.route('/api/provider/services', methods=['POST'])
def create_service():
    """Create a new service"""
    try:
        data = request.get_json()
        
        # Check for required fields
        required_fields = ['provider_id', 'name', 'category', 'price', 'duration']
        missing_fields = [field for field in required_fields if field not in data or data[field] == ""]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
        
        # Check if provider exists
        provider = User.query.get(data['provider_id'])
        if not provider:
            return jsonify({'error': 'Provider not found'}), 404
        
        # Create new service
        new_service = Service(
            provider_id=data['provider_id'],
            name=data['name'],
            category=data['category'],
            description=data.get('description', ''),
            price=data['price'],
            duration=data['duration'],
            location=data.get('location', ''),
            availability=data.get('availability', '{}'),
            image_url=data.get('image_url', ''),
            additional_info=data.get('additional_info', '{}'),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        db.session.add(new_service)
        db.session.commit()
        
        return jsonify({
            'message': 'Service created successfully',
            'service': new_service.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        print(f"Error creating service: {str(e)}")
        return jsonify({'error': str(e)}), 500

@service_bp.route('/api/provider/services', methods=['GET'])
def get_provider_services():
    """Get all services for a provider"""
    try:
        provider_id = request.args.get('provider_id')
        if not provider_id:
            return jsonify({'error': 'Provider ID is required'}), 400
            
        services = Service.query.filter_by(provider_id=provider_id).all()
        return jsonify({
            'services': [service.to_dict() for service in services]
        }), 200
        
    except Exception as e:
        print(f"Error fetching provider services: {str(e)}")
        return jsonify({'error': str(e)}), 500

@service_bp.route('/api/provider/services/<int:service_id>', methods=['GET'])
def get_service(service_id):
    """Get a specific service"""
    try:
        service = Service.query.get(service_id)
        if not service:
            return jsonify({'error': 'Service not found'}), 404
            
        return jsonify(service.to_dict()), 200
        
    except Exception as e:
        print(f"Error fetching service: {str(e)}")
        return jsonify({'error': str(e)}), 500

@service_bp.route('/api/provider/services/<int:service_id>', methods=['PUT'])
def update_service(service_id):
    """Update a service"""
    try:
        service = Service.query.get(service_id)
        if not service:
            return jsonify({'error': 'Service not found'}), 404
            
        data = request.get_json()
        
        # Update fields
        if 'name' in data:
            service.name = data['name']
        if 'category' in data:
            service.category = data['category']
        if 'description' in data:
            service.description = data['description']
        if 'price' in data:
            service.price = data['price']
        if 'duration' in data:
            service.duration = data['duration']
        if 'location' in data:
            service.location = data['location']
        if 'availability' in data:
            service.availability = data['availability']
        if 'image_url' in data:
            service.image_url = data['image_url']
        if 'additional_info' in data:
            service.additional_info = data['additional_info']
            
        service.updated_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            'message': 'Service updated successfully',
            'service': service.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error updating service: {str(e)}")
        return jsonify({'error': str(e)}), 500

@service_bp.route('/api/provider/services/<int:service_id>', methods=['DELETE'])
def delete_service(service_id):
    """Delete a service"""
    try:
        service = Service.query.get(service_id)
        if not service:
            return jsonify({'error': 'Service not found'}), 404
            
        db.session.delete(service)
        db.session.commit()
        
        return jsonify({
            'message': 'Service deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error deleting service: {str(e)}")
        return jsonify({'error': str(e)}), 500

@service_bp.route('/api/provider/services/upload-image', methods=['POST'])
def upload_service_image():
    """Upload an image for a service"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
            
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
            
        if file and allowed_file(file.filename):
            # Generate a unique filename
            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4()}_{filename}"
            file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
            
            # Save the file
            file.save(file_path)
            
            # Generate URL for the image
            # In a production environment, this would be a proper URL to your image server
            image_url = f"/uploads/services/{unique_filename}"
            
            return jsonify({
                'message': 'Image uploaded successfully',
                'image_url': image_url
            }), 200
        else:
            return jsonify({'error': f'Invalid file type. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}'}), 400
            
    except Exception as e:
        print(f"Error uploading service image: {str(e)}")
        return jsonify({'error': str(e)}), 500
