from flask import jsonify, request, url_for, send_from_directory
from flask_mail import Message
from datetime import datetime, timedelta
from models import db, User, Task, OTPVerification, ServiceProvider, Service, ProviderApprovalRequest, Review, Payment
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import os
import uuid

def init_routes(app, mail):
    def send_otp_email(user, otp):
        """Send OTP verification email to user"""
        try:
            # Print debug info
            print(f"Sending OTP email to: {user.email}")
            print(f"Using SMTP settings: Server={app.config['MAIL_SERVER']}, Port={app.config['MAIL_PORT']}")
            print(f"Username: {app.config['MAIL_USERNAME']}")
            
            msg = Message(
                'ProHub - Email Verification',
                recipients=[user.email]
            )
            msg.body = f'''
Hello {user.first_name},

Welcome to ProHub! Please verify your email address using the OTP below:

Your OTP: {otp}

This OTP will expire in 10 minutes.

If you didn't create an account with ProHub, please ignore this email.

Best regards,
ProHub Team
            '''
            mail.send(msg)
            print(f"OTP email sent successfully to {user.email}")
            return True
        except Exception as e:
            print(f"Failed to send OTP email: {str(e)}")
            return False

    # User routes
    @app.route('/api/register', methods=['POST'])
    def register_user():
        # Add debug logging
        print("Registration request received")
        
        try:
            data = request.get_json()
            print(f"Request data: {data}")
            
            # Check for required fields
            required_fields = ['firstName', 'lastName', 'email', 'phone', 'password']
            missing_fields = [field for field in required_fields if field not in data or not data[field]]
            
            if missing_fields:
                print(f"Missing required fields: {missing_fields}")
                return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
            
            # Get userType from request data (default to 'customer' if not provided)
            user_type = data.get('userType', 'customer')
            print(f"User registering as: {user_type}")
            
            # Check if user already exists
            if User.query.filter_by(email=data['email']).first():
                print(f"Email already exists: {data['email']}")
                return jsonify({'error': 'User with this email already exists'}), 400
            
            if User.query.filter_by(phone=data['phone']).first():
                print(f"Phone already exists: {data['phone']}")
                return jsonify({'error': 'User with this phone number already exists'}), 400
            
            # Create username from first name and last name
            username = f"{data['firstName'].lower()}.{data['lastName'].lower()}"
            base_username = username
            counter = 1
            
            # Ensure username is unique
            while User.query.filter_by(username=username).first():
                username = f"{base_username}{counter}"
                counter += 1
            
            # Create new user with user_type
            hashed_password = generate_password_hash(data['password'])
            new_user = User(
                first_name=data['firstName'],
                last_name=data['lastName'],
                username=username,
                email=data['email'],
                phone=data['phone'],
                password=hashed_password,
                user_type=user_type,  # Set user_type during registration
                is_verified=False
            )
            
            db.session.add(new_user)
            db.session.commit()
            print(f"User created with ID: {new_user.id}, Type: {user_type}")
            
            # If user is registering as a service provider, create ServiceProvider record
            if user_type == 'provider':
                print("Creating ServiceProvider record for provider registration")
                service_provider = ServiceProvider(
                    user_id=new_user.id,
                    profile_completed=False,  # Profile not completed yet
                    is_approved=False,
                    approval_requested=False
                )
                db.session.add(service_provider)
                db.session.commit()
                print(f"ServiceProvider record created with ID: {service_provider.id}")
            
            # Generate OTP
            otp_record = OTPVerification(user_id=new_user.id)
            db.session.add(otp_record)
            db.session.commit()
            print(f"OTP generated: {otp_record.otp}")
            
            # Send OTP
            try:
                if send_otp_email(new_user, otp_record.otp):
                    print("OTP email sent successfully")
                else:
                    print("OTP email sending failed")
            except Exception as e:
                print(f"Error sending OTP email: {str(e)}")
                # Even if email fails, allow registration to proceed
            
            return jsonify({
                'message': 'User registered successfully. Please verify your email.',
                'user_id': new_user.id,
                'email': new_user.email,
                'user_type': user_type
            }), 201
            
        except Exception as e:
            print(f"Registration error: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Registration failed: {str(e)}'}), 400
    
    @app.route('/api/verify-otp', methods=['POST'])
    def verify_otp():
        data = request.get_json()
        user_id = data.get('user_id')
        email = data.get('email')
        otp = data.get('otp')
        
        if not user_id and not email:
            return jsonify({'error': 'User ID or email is required'}), 400
        
        if not otp:
            return jsonify({'error': 'OTP is required'}), 400
        
        # Find user
        user = None
        if user_id:
            user = User.query.get(user_id)
        elif email:
            user = User.query.filter_by(email=email).first()
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check if user is already verified
        if user.is_verified:
            return jsonify({'message': 'User is already verified'}), 200
        
        # Find OTP record
        otp_record = OTPVerification.query.filter_by(
            user_id=user.id
        ).order_by(OTPVerification.created_at.desc()).first()
        
        if not otp_record:
            return jsonify({'error': 'No OTP found for this user'}), 404
        
        # Verify OTP
        if not otp_record.is_valid():
            return jsonify({'error': 'OTP has expired. Please request a new one.'}), 400
        
        if otp_record.otp != otp:
            return jsonify({'error': 'Invalid OTP'}), 400
        
        # Mark user as verified
        user.is_verified = True
        db.session.commit()
        
        # Delete OTP record
        db.session.delete(otp_record)
        db.session.commit()
        
        # Get user data with correct user_type
        user_dict = user.to_dict()
        
        # Ensure user_type is correctly set based on ServiceProvider record
        if user.user_type == 'provider':
            # Verify ServiceProvider record exists
            service_provider = ServiceProvider.query.filter_by(user_id=user.id).first()
            if service_provider:
                user_dict['user_type'] = 'provider'
                print(f"Verified user {user.email} as service provider")
            else:
                print(f"Warning: User {user.email} has user_type='provider' but no ServiceProvider record")
        
        return jsonify({
            'message': 'Email verified successfully',
            'user': user_dict
        }), 200
    
    @app.route('/api/resend-otp', methods=['POST'])
    def resend_otp():
        data = request.get_json()
        email = data.get('email')
        
        if not email:
            return jsonify({'error': 'Email is required'}), 400
        
        # Find user
        user = User.query.filter_by(email=email).first()
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check if user is already verified
        if user.is_verified:
            return jsonify({'message': 'User is already verified'}), 200
        
        # Delete existing OTP records for this user
        OTPVerification.query.filter_by(user_id=user.id).delete()
        
        # Generate new OTP
        otp_record = OTPVerification(user_id=user.id)
        db.session.add(otp_record)
        db.session.commit()
        
        # Send OTP
        send_otp_email(user, otp_record.otp)
        
        return jsonify({
            'message': 'OTP resent successfully',
            'user_id': user.id,
            'email': user.email
        }), 200

    @app.route('/api/forgot-password', methods=['POST'])
    def forgot_password():
        """Request password reset OTP"""
        try:
            data = request.get_json()
            email = data.get('email')
            
            if not email:
                return jsonify({'error': 'Email is required'}), 400
            
            # Find user
            user = User.query.filter_by(email=email).first()
            if not user:
                return jsonify({'error': 'No account found with this email address'}), 404
            
            # Check if user is verified
            if not user.is_verified:
                return jsonify({'error': 'Please verify your email first before resetting password'}), 400
            
            # Delete existing OTP records for this user
            OTPVerification.query.filter_by(user_id=user.id).delete()
            
            # Generate new OTP for password reset
            otp_record = OTPVerification(user_id=user.id)
            db.session.add(otp_record)
            db.session.commit()
            
            # Send password reset OTP email
            try:
                msg = Message(
                    'ProHub - Password Reset',
                    recipients=[user.email]
                )
                msg.body = f'''
Hello {user.first_name},

You have requested to reset your password for your ProHub account.

Your password reset OTP: {otp_record.otp}

This OTP will expire in 10 minutes.

If you didn't request a password reset, please ignore this email and your password will remain unchanged.

Best regards,
ProHub Team
                '''
                mail.send(msg)
                print(f"Password reset OTP sent successfully to {user.email}")
                
                return jsonify({
                    'message': 'Password reset OTP sent to your email',
                    'user_id': user.id,
                    'email': user.email
                }), 200
                
            except Exception as e:
                print(f"Failed to send password reset email: {str(e)}")
                # Clean up the OTP record if email sending fails
                db.session.delete(otp_record)
                db.session.commit()
                return jsonify({'error': 'Failed to send reset email. Please try again.'}), 500
                
        except Exception as e:
            print(f"Forgot password error: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to process password reset request: {str(e)}'}), 500

    @app.route('/api/verify-reset-otp', methods=['POST'])
    def verify_reset_otp():
        """Verify OTP for password reset"""
        try:
            data = request.get_json()
            user_id = data.get('user_id')
            email = data.get('email')
            otp = data.get('otp')
            
            if not otp:
                return jsonify({'error': 'OTP is required'}), 400
            
            if not user_id and not email:
                return jsonify({'error': 'User ID or email is required'}), 400
            
            # Find user
            user = None
            if user_id:
                user = User.query.get(user_id)
            elif email:
                user = User.query.filter_by(email=email).first()
            
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            # Find OTP record
            otp_record = OTPVerification.query.filter_by(
                user_id=user.id
            ).order_by(OTPVerification.created_at.desc()).first()
            
            if not otp_record:
                return jsonify({'error': 'No OTP found. Please request a new password reset.'}), 404
            
            # Verify OTP
            if not otp_record.is_valid():
                return jsonify({'error': 'OTP has expired. Please request a new password reset.'}), 400
            
            if otp_record.otp != otp:
                return jsonify({'error': 'Invalid OTP. Please check and try again.'}), 400
            
            # OTP is valid - don't delete it yet, we'll delete it after password reset
            return jsonify({
                'message': 'OTP verified successfully',
                'user_id': user.id,
                'email': user.email,
                'otp_token': f"{user.id}_{otp_record.otp}"  # Simple token for password reset
            }), 200
            
        except Exception as e:
            print(f"OTP verification error: {str(e)}")
            return jsonify({'error': f'Failed to verify OTP: {str(e)}'}), 500

    @app.route('/api/reset-password', methods=['POST'])
    def reset_password():
        """Reset password after OTP verification"""
        try:
            data = request.get_json()
            user_id = data.get('user_id')
            otp_token = data.get('otp_token')
            new_password = data.get('new_password')
            
            if not all([user_id, otp_token, new_password]):
                return jsonify({'error': 'User ID, OTP token, and new password are required'}), 400
            
            if len(new_password) < 6:
                return jsonify({'error': 'Password must be at least 6 characters long'}), 400
            
            # Find user
            user = User.query.get(user_id)
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            # Verify OTP token format
            try:
                token_user_id, token_otp = otp_token.split('_', 1)
                if int(token_user_id) != user_id:
                    return jsonify({'error': 'Invalid reset token'}), 400
            except:
                return jsonify({'error': 'Invalid reset token format'}), 400
            
            # Find and verify OTP record
            otp_record = OTPVerification.query.filter_by(
                user_id=user.id,
                otp=token_otp
            ).order_by(OTPVerification.created_at.desc()).first()
            
            if not otp_record:
                return jsonify({'error': 'Invalid or expired reset token'}), 400
            
            if not otp_record.is_valid():
                # Clean up expired OTP
                db.session.delete(otp_record)
                db.session.commit()
                return jsonify({'error': 'Reset token has expired. Please request a new password reset.'}), 400
            
            # Update password
            hashed_password = generate_password_hash(new_password)
            user.password = hashed_password
            
            # Delete the OTP record
            db.session.delete(otp_record)
            db.session.commit()
            
            print(f"Password reset successfully for user: {user.email}")
            
            return jsonify({
                'message': 'Password reset successfully. You can now login with your new password.'
            }), 200
            
        except Exception as e:
            print(f"Password reset error: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to reset password: {str(e)}'}), 500

    @app.route('/api/upload-profile-image', methods=['POST'])
    def upload_profile_image():
        """Upload profile image for a user"""
        try:
            user_id = request.form.get('user_id')
            if not user_id:
                return jsonify({'error': 'User ID is required'}), 400
            
            # Check if user exists
            user = User.query.get(user_id)
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            # Check if file was uploaded
            if 'profile_image' not in request.files:
                return jsonify({'error': 'No file uploaded'}), 400
            
            file = request.files['profile_image']
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            # Validate file type
            allowed_extensions = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
            file_ext = file.filename.rsplit('.', 1)[1].lower() if '.' in file.filename else ''
            
            if file_ext not in allowed_extensions:
                return jsonify({'error': 'Invalid file type. Please use PNG, JPG, JPEG, GIF, or WebP'}), 400
            
            # Create uploads directory if it doesn't exist
            uploads_dir = os.path.join(os.path.dirname(__file__), 'uploads', 'profile_images')
            os.makedirs(uploads_dir, exist_ok=True)
            
            # Generate unique filename
            unique_filename = f"{uuid.uuid4()}_{secure_filename(file.filename)}"
            file_path = os.path.join(uploads_dir, unique_filename)
            
            # Save file
            file.save(file_path)
            
            # Create URL for the uploaded file
            image_url = f"/uploads/profile_images/{unique_filename}"
            
            # Update user's profile image URL
            user.profile_image_url = image_url
            db.session.commit()
            
            return jsonify({
                'message': 'Profile image uploaded successfully',
                'image_url': image_url
            }), 200
            
        except Exception as e:
            print(f"Profile image upload error: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to upload profile image: {str(e)}'}), 500
    
    @app.route('/uploads/profile_images/<filename>')
    def serve_profile_image(filename):
        """Serve uploaded profile images"""
        try:
            uploads_dir = os.path.join(os.path.dirname(__file__), 'uploads', 'profile_images')
            return send_from_directory(uploads_dir, filename)
        except Exception as e:
            print(f"Error serving profile image: {str(e)}")
            return jsonify({'error': 'Image not found'}), 404
    
    @app.route('/api/login', methods=['POST'])
    def login():
        """Login a user and return a token"""
        try:
            print("Login request received")
            data = request.get_json()
            email = data.get('email')
            password = data.get('password')
            
            print(f"Login attempt for email: {email}")
            
            if not email or not password:
                print("Login error: Email or password missing")
                return jsonify({'error': 'Email and password are required'}), 400
                
            # Check for admin credentials first
            if email == 'prohub322@gmail.com':
                print("Admin login attempt detected")
                
                # Find or create admin user
                admin_user = User.query.filter_by(email=email).first()
                
                if not admin_user:
                    print("Admin user not found, creating admin user")
                    # Create admin user if doesn't exist
                    admin_user = User(
                        first_name='Admin',
                        last_name='User',
                        username='admin',
                        email='prohub322@gmail.com',
                        phone='+1234567890',
                        password=generate_password_hash('Admin@123'),
                        user_type='admin',
                        is_verified=True
                    )
                    db.session.add(admin_user)
                    db.session.commit()
                    print("Admin user created automatically")
                
                # Verify admin password
                if not check_password_hash(admin_user.password, password):
                    print("Invalid admin password")
                    return jsonify({'error': 'Invalid email or password'}), 401
                
                # Generate token for admin
                import secrets
                token = secrets.token_hex(32)
                
                admin_dict = admin_user.to_dict()
                admin_dict['user_type'] = 'admin'
                
                print(f"Admin login successful: {email}")
                
                return jsonify({
                    'message': 'Admin login successful',
                    'user': admin_dict,
                    'token': token
                }), 200
            
            # Regular user login flow
            user = User.query.filter_by(email=email).first()
            if not user:
                print(f"Login error: User not found for email {email}")
                return jsonify({'error': 'Invalid email or password'}), 401
                
            # Check password
            if not check_password_hash(user.password, password):
                print(f"Login error: Invalid password for user {email}")
                return jsonify({'error': 'Invalid email or password'}), 401
                
            # Check if user is verified
            if not user.is_verified:
                print(f"Login error: User {email} is not verified")
                return jsonify({'error': 'Please verify your email before logging in'}), 403
                
            # Generate a simple token (in a real app, use JWT)
            import secrets
            token = secrets.token_hex(32)
            
            # Get user data and ensure user_type is set correctly
            user_dict = user.to_dict()
            
            # Check if user is a service provider by looking at ServiceProvider table
            service_provider = ServiceProvider.query.filter_by(user_id=user.id).first()
            
            if service_provider:
                # User has a service provider profile - mark as provider
                user_dict['user_type'] = 'provider'
                if user.user_type != 'provider':
                    user.user_type = 'provider'
                    db.session.commit()
                    print(f"Updated user type to 'provider' for {email} (has ServiceProvider profile)")
                else:
                    print(f"User {email} confirmed as service provider")
            elif not user_dict.get('user_type') or user_dict.get('user_type') == 'customer':
                # Default to customer if no user type is set or explicitly customer
                user_dict['user_type'] = 'customer'
                if user.user_type != 'customer':
                    user.user_type = 'customer'
                    db.session.commit()
                    print(f"Set user type to 'customer' for {email}")
                else:
                    print(f"User {email} confirmed as customer")
            else:
                print(f"User {email} has existing user_type: {user.user_type}")
                
            print(f"Login successful for {email}, user_type: {user_dict['user_type']}")
            
            # In a real app, you would store this token in a database
            # For now, we'll just return it
            
            return jsonify({
                'message': 'Login successful',
                'user': user_dict,
                'token': token
            }), 200
            
        except Exception as e:
            print(f"Login error: {str(e)}")
            return jsonify({'error': f'Login failed: {str(e)}'}), 400
        
    # Provider API endpoints
    @app.route('/api/provider/services', methods=['GET'])
    def get_provider_services():
        """Get all services for a provider"""
        provider_id = request.args.get('provider_id')
        
        if not provider_id:
            return jsonify({'error': 'Provider ID is required'}), 400
            
        try:
            services = Service.query.filter_by(provider_id=provider_id).all()
            
            # Enhance each service with booking count and rating
            enhanced_services = []
            for service in services:
                service_dict = service.to_dict()
                
                # Count bookings for this service
                booking_count = Task.query.filter_by(service_id=service.id).count()
                service_dict['bookings'] = booking_count
                
                # Calculate average rating (placeholder for now)
                service_dict['rating'] = 4.5  # TODO: Implement proper rating system
                
                # Add provider details
                provider = User.query.get(service.provider_id)
                if provider:
                    service_dict['provider_name'] = f"{provider.first_name} {provider.last_name}"
                    service_dict['provider_phone'] = provider.phone
                    service_dict['provider_email'] = provider.email
                
                enhanced_services.append(service_dict)
            
            return jsonify({
                'services': enhanced_services
            }), 200
        except Exception as e:
            print(f"Error fetching provider services: {str(e)}")
            return jsonify({'error': 'Failed to fetch services'}), 500
    
    @app.route('/api/provider/services', methods=['POST'])
    def add_provider_service():
        """Add a new service for a provider"""
        data = request.get_json()
        print(f"Received service data: {data}")
        
        required_fields = ['provider_id', 'name', 'category', 'price']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {missing_fields}'}), 400
            
        try:
            # Check if provider exists
            provider = User.query.get(data['provider_id'])
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
                
            # Convert availability to JSON string if it's a dict
            availability = data.get('availability')
            if availability and isinstance(availability, dict):
                import json
                availability = json.dumps(availability)
            
            # Create new service
            new_service = Service(
                provider_id=data['provider_id'],
                name=data['name'],
                category=data['category'],
                description=data.get('description', ''),
                price=float(data['price']),
                duration=int(data.get('duration', 60)),
                location=data.get('location', ''),
                availability=availability,
                image_url=data.get('image_url', ''),
                additional_info=data.get('additional_info')
            )
            
            db.session.add(new_service)
            db.session.commit()
            
            return jsonify({
                'message': 'Service added successfully',
                'service': new_service.to_dict()
            }), 201
        except Exception as e:
            print(f"Error adding service: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to add service: {str(e)}'}), 500
    
    @app.route('/api/provider/bookings', methods=['GET'])
    def get_provider_bookings():
        """Get all bookings for a provider"""
        provider_id = request.args.get('provider_id')
        
        if not provider_id:
            return jsonify({'error': 'Provider ID is required'}), 400
            
        try:
            # Get all services for this provider
            services = Service.query.filter_by(provider_id=provider_id).all()
            service_ids = [service.id for service in services] if services else []
            
            # Get all bookings for these services
            if service_ids:
                bookings = Task.query.filter(Task.service_id.in_(service_ids)).all()
            else:
                bookings = []
            
            # Add service details to each booking
            result = []
            for booking in bookings:
                booking_dict = booking.to_dict()
                service = next((s for s in services if s.id == booking.service_id), None)
                if service:
                    booking_dict['service_name'] = service.name
                    booking_dict['service_price'] = service.price
                    booking_dict['service_duration'] = service.duration
                
                # Add customer details
                customer = User.query.get(booking.user_id)
                if customer:
                    booking_dict['customer_name'] = f"{customer.first_name} {customer.last_name}"
                    booking_dict['customer_email'] = customer.email
                    booking_dict['customer_phone'] = customer.phone
                    booking_dict['customer_profile_image'] = customer.profile_image_url
                
                # Format date and time properly
                if booking.due_date:
                    booking_dict['date'] = booking.due_date.strftime('%Y-%m-%d')
                    booking_dict['time'] = booking.due_date.strftime('%H:%M')
                else:
                    booking_dict['date'] = 'Not set'
                    booking_dict['time'] = 'Not set'
                
                result.append(booking_dict)
            
            return jsonify({
                'bookings': result
            }), 200
        except Exception as e:
            print(f"Error fetching provider bookings: {str(e)}")
            return jsonify({'error': 'Failed to fetch bookings'}), 500
    
    @app.route('/api/provider/analytics', methods=['GET'])
    def get_provider_analytics():
        """Get analytics data for a provider"""
        provider_id = request.args.get('provider_id')
        
        if not provider_id:
            return jsonify({'error': 'Provider ID is required'}), 400
            
        try:
            # Get all services for this provider
            services = Service.query.filter_by(provider_id=provider_id).all()
            service_ids = [service.id for service in services] if services else []
            
            # Get all bookings for these services
            if service_ids:
                bookings = Task.query.filter(Task.service_id.in_(service_ids)).all()
            else:
                bookings = []
            
            # Calculate analytics
            total_bookings = len(bookings)
            completed_bookings = sum(1 for booking in bookings if booking.status == 'completed')
            cancelled_bookings = sum(1 for booking in bookings if booking.status == 'cancelled')
            
            # Note: Revenue is not calculated here anymore - providers only see approved payments
            
            # Calculate real average rating from reviews
            avg_rating = 0
            if service_ids:
                # Get provider's service provider record
                provider = ServiceProvider.query.filter_by(user_id=provider_id).first()
                if provider:
                    # Get all reviews for this provider
                    reviews = Review.query.filter_by(provider_id=provider.id).all()
                    if reviews:
                        total_rating = sum(review.rating for review in reviews)
                        avg_rating = round(total_rating / len(reviews), 1)
            
            return jsonify({
                'analytics': {
                    'totalBookings': total_bookings,
                    'completedBookings': completed_bookings,
                    'cancelledBookings': cancelled_bookings,
                    'averageRating': avg_rating,
                }
            }), 200
        except Exception as e:
            print(f"Error fetching provider analytics: {str(e)}")
            return jsonify({'error': 'Failed to fetch analytics'}), 500
    
    @app.route('/api/users', methods=['POST'])
    def create_user():
        data = request.get_json()
        
        # Check if user already exists
        if User.query.filter_by(email=data['email']).first():
            return jsonify({'error': 'User with this email already exists'}), 400
        
        # Create new user
        hashed_password = generate_password_hash(data['password'])
        new_user = User(
            username=data['username'],
            email=data['email'],
            password=hashed_password
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        return jsonify({'message': 'User created successfully', 'user': new_user.to_dict()}), 201
    
    @app.route('/api/users/<int:user_id>', methods=['GET'])
    def get_user(user_id):
        user = User.query.get_or_404(user_id)
        return jsonify(user.to_dict())
        
    @app.route('/api/users/me', methods=['GET'])
    def get_current_user():
        # Get token from Authorization header
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Authorization header missing or invalid'}), 401
            
        token = auth_header.split(' ')[1]
        
        # In a real app, you would validate the token against a database
        # For now, we'll just check if it exists and get the user from the token payload
        # This is a simplified version - in production, use proper JWT validation
        
        # Get user from token (simplified)
        try:
            # Get user from local storage (this is a simplified approach)
            # In a real app, you would decode the JWT and get the user ID
            user_json = request.headers.get('X-User-Data')
            if user_json:
                import json
                user_data = json.loads(user_json)
                user_id = user_data.get('id')
                if user_id:
                    user = User.query.get(user_id)
                    if user:
                        return jsonify(user.to_dict()), 200
            
            # If we can't get the user from headers, try to find by token
            # This is just a placeholder - in a real app, tokens would be stored
            # For demo purposes, just return a success with empty user
            return jsonify({
                'id': 0,
                'username': 'demo_user',
                'email': 'demo@example.com',
                'first_name': 'Demo',
                'last_name': 'User',
                'is_verified': True,
                'user_type': request.args.get('user_type', 'customer')
            }), 200
            
        except Exception as e:
            print(f"Error getting current user: {str(e)}")
            return jsonify({'error': 'Failed to authenticate user'}), 401
    
    @app.route('/api/logout', methods=['POST'])
    def logout():
        # In a real application with sessions or JWT tokens,
        # you would invalidate the session or token here
        return jsonify({'message': 'Logged out successfully'}), 200
        

    
    # Task routes
    @app.route('/api/tasks', methods=['GET'])
    def get_tasks():
        user_id = request.args.get('user_id')
        if user_id:
            tasks = Task.query.filter_by(user_id=user_id).all()
        else:
            tasks = Task.query.all()
        
        return jsonify([task.to_dict() for task in tasks])
    
    @app.route('/api/tasks', methods=['POST'])
    def create_task():
        data = request.get_json()
        
        new_task = Task(
            title=data['title'],
            description=data.get('description', ''),
            user_id=data['user_id'],
            due_date=data.get('due_date'),
            service_id=data.get('service_id'),
            status=data.get('status', 'pending')
        )
        
        db.session.add(new_task)
        db.session.commit()
        
        return jsonify({'message': 'Task created successfully', 'task': new_task.to_dict()}), 201
        
    @app.route('/api/bookings/create', methods=['POST'])
    def create_booking():
        """Create a new booking for customer"""
        try:
            data = request.get_json()
            
            required_fields = ['customer_id', 'service_id', 'booking_date', 'booking_time', 'service_location']
            missing_fields = [field for field in required_fields if field not in data or not str(data[field]).strip()]
            
            if missing_fields:
                return jsonify({'error': f'Missing required fields: {missing_fields}'}), 400
            
            # Validate customer
            customer = User.query.get(data['customer_id'])
            if not customer:
                return jsonify({'error': 'Customer not found'}), 404
            
            # Validate service
            service_id = data.get('service_id')
            if not service_id:
                return jsonify({'error': 'Service ID is required'}), 400
                
            service = Service.query.get(service_id)
            if not service:
                return jsonify({'error': 'Service not found'}), 404
            
            # Parse booking date and time
            try:
                booking_datetime = datetime.strptime(
                    f"{data['booking_date']} {data['booking_time']}", 
                    "%Y-%m-%d %H:%M"
                )
            except ValueError:
                return jsonify({'error': 'Invalid date or time format'}), 400
            
            # Create booking with enhanced fields
            booking = Task(
                title=f"Booking for {service.name}",
                description=data.get('notes', ''),
                user_id=data['customer_id'],
                service_id=data['service_id'],
                due_date=booking_datetime,
                status='pending'
            )
            
            db.session.add(booking)
            db.session.flush()  # Flush to get the booking ID
            
            # Immediately create payment record when booking is created
            # Generate transaction ID
            import uuid
            transaction_id = f"TXN_{uuid.uuid4().hex[:12].upper()}"
            
            # Get provider details
            provider = ServiceProvider.query.filter_by(user_id=service.provider_id).first()
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Create payment record in pending state
            payment = Payment(
                booking_id=booking.id,
                provider_id=provider.id,
                customer_id=data['customer_id'],
                service_id=data['service_id'],
                amount=service.price,
                payment_method='pending',  # Will be updated during payment
                payment_status='pending',
                admin_status='pending',
                service_location=data['service_location'],
                booking_instructions=data.get('booking_instructions', ''),
                transaction_id=transaction_id
            )
            
            db.session.add(payment)
            db.session.commit()
            
            # Get complete booking details
            booking_dict = booking.to_dict()
            booking_dict['service_name'] = service.name
            booking_dict['service_price'] = service.price
            booking_dict['service_category'] = service.category
            booking_dict['service_location'] = data['service_location']
            booking_dict['booking_instructions'] = data.get('booking_instructions', '')
            booking_dict['payment_id'] = payment.id
            booking_dict['transaction_id'] = transaction_id
            
            # Get provider details
            provider_user = User.query.get(service.provider_id)
            if provider_user:
                booking_dict['provider_name'] = f"{provider_user.first_name} {provider_user.last_name}"
                booking_dict['provider_phone'] = provider_user.phone
                booking_dict['provider_email'] = provider_user.email
            
            return jsonify({
                'message': 'Booking created successfully. Please proceed to payment.',
                'booking': booking_dict
            }), 201
            
        except Exception as e:
            print(f"Error creating booking: {str(e)}")
            db.session.rollback()
            return jsonify({'error': 'Failed to create booking'}), 500
    
    @app.route('/api/tasks/<int:task_id>', methods=['PUT'])
    def update_task(task_id):
        task = Task.query.get_or_404(task_id)
        data = request.get_json()
        
        task.title = data.get('title', task.title)
        task.description = data.get('description', task.description)
        task.completed = data.get('completed', task.completed)
        task.due_date = data.get('due_date', task.due_date)
        
        db.session.commit()
        
        return jsonify({'message': 'Task updated successfully', 'task': task.to_dict()})
    
    @app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
    def delete_task(task_id):
        task = Task.query.get_or_404(task_id)
        
        db.session.delete(task)
        db.session.commit()
        
        return jsonify({'message': 'Task deleted successfully'})
    
    # All Services route for Dashboard
    @app.route('/api/services', methods=['GET'])
    def get_all_services():
        """Get all services for the dashboard"""
        try:
            services = Service.query.all()
            
            # Get provider details for each service
            result = []
            for service in services:
                service_dict = service.to_dict()
                
                # Get provider details
                provider = User.query.get(service.provider_id)
                if provider:
                    service_dict['provider_name'] = f"{provider.first_name} {provider.last_name}"
                    service_dict['provider_phone'] = provider.phone
                    service_dict['provider_email'] = provider.email
                
                result.append(service_dict)
                
            return jsonify({
                'services': result
            }), 200
        except Exception as e:
            print(f"Error fetching all services: {str(e)}")
            return jsonify({'error': 'Failed to fetch services'}), 500
    
    # Service Provider routes
    @app.route('/api/user-type', methods=['POST'])
    def set_user_type():
        data = request.get_json()
        user_id = data.get('user_id')
        user_type = data.get('user_type')
        
        if not user_id or not user_type:
            return jsonify({'error': 'User ID and user type are required'}), 400
        
        if user_type not in ['customer', 'provider']:
            return jsonify({'error': 'Invalid user type. Must be "customer" or "provider"'}), 400
        
        # Find user
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Update user type
        user.user_type = user_type
        db.session.commit()
        
        return jsonify({
            'message': 'User type updated successfully',
            'user': user.to_dict()
        }), 200
    
    @app.route('/api/service-providers', methods=['POST'])
    def register_service_provider():
        data = request.get_json()
        user_id = data.get('user_id')
        
        # Check if required fields are present
        required_fields = ['profession', 'street_address', 'city', 'state', 'postal_code', 'country']
        missing_fields = [field for field in required_fields if field not in data or not data[field]]
        
        if missing_fields:
            return jsonify({'error': f'Missing required fields: {", ".join(missing_fields)}'}), 400
        
        # Find user
        user = User.query.get(user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Check if already a service provider
        if ServiceProvider.query.filter_by(user_id=user_id).first():
            return jsonify({'error': 'This user is already registered as a service provider'}), 400
        
        # Create service provider profile
        new_provider = ServiceProvider(
            user_id=user_id,
            profession=data['profession'],
            company_name=data.get('company_name', ''),
            description=data.get('description', ''),
            experience_years=data.get('experience_years'),
            street_address=data['street_address'],
            city=data['city'],
            state=data['state'],
            postal_code=data['postal_code'],
            country=data['country'],
            service_radius=data.get('service_radius'),
            website=data.get('website', ''),
            hourly_rate=data.get('hourly_rate'),
            available_hours=data.get('available_hours', ''),
            skills=data.get('skills', '')
        )
        
        # Update user type
        user.user_type = 'provider'
        
        db.session.add(new_provider)
        db.session.commit()
        
        return jsonify({
            'message': 'Service provider registered successfully',
            'provider': new_provider.to_dict(),
            'user': user.to_dict()
        }), 201
    
    @app.route('/api/service-providers', methods=['GET'])
    def get_service_providers():
        providers = ServiceProvider.query.all()
        result = []
        
        for provider in providers:
            user = User.query.get(provider.user_id)
            if user:
                provider_data = provider.to_dict()
                provider_data['user'] = user.to_dict()
                result.append(provider_data)
        
        return jsonify(result), 200
    
    @app.route('/api/service-providers/<int:provider_id>', methods=['GET'])
    def get_service_provider(provider_id):
        provider = ServiceProvider.query.get_or_404(provider_id)
        user = User.query.get(provider.user_id)
        
        provider_data = provider.to_dict()
        provider_data['user'] = user.to_dict()
        
        return jsonify(provider_data), 200
    
    @app.route('/api/users/<int:user_id>/provider', methods=['GET'])
    def get_provider_by_user(user_id):
        provider = ServiceProvider.query.filter_by(user_id=user_id).first()
        
        if not provider:
            return jsonify({'error': 'Service provider profile not found for this user'}), 404
        
        user = User.query.get(user_id)
        provider_data = provider.to_dict()
        provider_data['user'] = user.to_dict()
        
        return jsonify(provider_data), 200
    
    @app.route('/api/users/<int:user_id>/bookings', methods=['GET'])
    def get_user_bookings(user_id):
        """Get all bookings for a specific user (customer)"""
        try:
            # Check if user exists
            user = User.query.get(user_id)
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            # Get all bookings for this user
            bookings = Task.query.filter_by(user_id=user_id).order_by(Task.due_date.desc()).all()
            
            # Add service and provider details to each booking
            result = []
            for booking in bookings:
                booking_dict = booking.to_dict()
                
                # Add service details
                if booking.service_id:
                    service = Service.query.get(booking.service_id)
                    if service:
                        booking_dict['service_name'] = service.name
                        booking_dict['service_price'] = service.price
                        booking_dict['service_duration'] = service.duration
                        booking_dict['service_category'] = service.category
                        
                        # Add provider details
                        provider_user = User.query.get(service.provider_id)
                        if provider_user:
                            booking_dict['provider_name'] = f"{provider_user.first_name} {provider_user.last_name}"
                            booking_dict['provider_email'] = provider_user.email
                            booking_dict['provider_phone'] = provider_user.phone
                            booking_dict['provider_profile_image'] = provider_user.profile_image_url
                            
                            # Get provider ID for review functionality
                            provider = ServiceProvider.query.filter_by(user_id=service.provider_id).first()
                            if provider:
                                booking_dict['provider_id'] = provider.id
                
                # Add payment information if available
                payment = Payment.query.filter_by(booking_id=booking.id).first()
                if payment:
                    booking_dict['payment_method'] = payment.payment_method
                    booking_dict['transaction_id'] = payment.transaction_id
                    booking_dict['paid_at'] = payment.paid_at.isoformat() if payment.paid_at else None
                    booking_dict['admin_status'] = payment.admin_status
                
                # Format date and time properly
                if booking.due_date:
                    booking_dict['date'] = booking.due_date.strftime('%Y-%m-%d')
                    booking_dict['time'] = booking.due_date.strftime('%H:%M')
                    booking_dict['formatted_date'] = booking.due_date.strftime('%B %d, %Y')
                else:
                    booking_dict['date'] = 'Not set'
                    booking_dict['time'] = 'Not set'
                    booking_dict['formatted_date'] = 'Date not set'
                
                # Check if review exists for completed bookings
                if booking.status == 'completed':
                    review = Review.query.filter_by(booking_id=booking.id).first()
                    booking_dict['can_review'] = True
                    booking_dict['has_reviewed'] = review is not None
                else:
                    booking_dict['can_review'] = False
                    booking_dict['has_reviewed'] = False
                
                result.append(booking_dict)
            
            return jsonify({
                'bookings': result
            }), 200
        except Exception as e:
            print(f"Error fetching user bookings: {str(e)}")
            return jsonify({'error': 'Failed to fetch bookings'}), 500
    
    @app.route('/api/admin/stats', methods=['GET'])
    def get_admin_stats():
        """Get admin dashboard statistics"""
        try:
            # Count total users excluding admins
            total_users = User.query.filter(User.user_type != 'admin').count()
            
            # Count only approved providers
            total_providers = ServiceProvider.query.filter_by(
                is_approved=True,
                profile_completed=True
            ).count()
            
            return jsonify({
                'stats': {
                    'totalUsers': total_users,
                    'totalProviders': total_providers
                }
            }), 200
            
        except Exception as e:
            print(f"Error fetching admin stats: {str(e)}")
            return jsonify({'error': f'Failed to fetch admin stats: {str(e)}'}), 500
    
    @app.route('/api/admin/recent-users', methods=['GET'])
    def get_recent_users():
        """Get recent user registrations"""
        try:
            # Get the 10 most recent users
            recent_users = User.query.order_by(User.created_at.desc()).limit(10).all()
            
            result = []
            for user in recent_users:
                user_dict = user.to_dict()
                # Check if user is a service provider
                provider = ServiceProvider.query.filter_by(user_id=user.id).first()
                if provider:
                    user_dict['user_type'] = 'provider'
                elif not user_dict.get('user_type'):
                    user_dict['user_type'] = 'customer'
                
                result.append(user_dict)
            
            return jsonify({
                'users': result
            }), 200
        except Exception as e:
            print(f"Error fetching recent users: {str(e)}")
            return jsonify({'error': 'Failed to fetch recent users'}), 500

    # Provider Profile Creation and Management
    @app.route('/api/provider/profile/create', methods=['POST'])
    def create_provider_profile():
        """Create or update provider profile"""
        try:
            data = request.get_json()
            user_id = data.get('user_id')
            
            if not user_id:
                return jsonify({'error': 'User ID is required'}), 400
            
            # Check if user exists and is a provider
            user = User.query.get(user_id)
            if not user:
                return jsonify({'error': 'User not found'}), 404
                
            if user.user_type != 'provider':
                return jsonify({'error': 'User is not a service provider'}), 403
            
            # Get or create ServiceProvider record
            provider = ServiceProvider.query.filter_by(user_id=user_id).first()
            if not provider:
                provider = ServiceProvider(user_id=user_id)
                db.session.add(provider)
            
            # Validate required fields
            required_fields = ['provider_name', 'work_types', 'city', 'service_radius']
            missing_fields = [field for field in required_fields if field not in data or not data[field]]
            
            if missing_fields:
                return jsonify({'error': f'Missing required fields: {missing_fields}'}), 400
            
            # Update provider profile
            provider.provider_name = data['provider_name']
            provider.work_types = data['work_types'] if isinstance(data['work_types'], str) else ','.join(data['work_types'])
            provider.city = data['city']
            provider.service_radius = int(data['service_radius'])
            provider.profile_completed = True
            
            # Optional fields
            if 'description' in data:
                provider.description = data['description']
            if 'experience_years' in data:
                provider.experience_years = float(data['experience_years'])
            if 'hourly_rate' in data:
                provider.hourly_rate = float(data['hourly_rate'])
            
            db.session.commit()
            
            return jsonify({
                'message': 'Profile created successfully',
                'provider': provider.to_dict()
            }), 200
            
        except Exception as e:
            print(f"Error creating provider profile: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to create profile: {str(e)}'}), 500
    
    @app.route('/api/provider/profile/update', methods=['PUT'])
    def update_provider_profile():
        """Update existing provider profile"""
        try:
            data = request.get_json()
            user_id = data.get('user_id')
            
            if not user_id:
                return jsonify({'error': 'User ID is required'}), 400
            
            # Check if user exists and is a provider
            user = User.query.get(user_id)
            if not user:
                return jsonify({'error': 'User not found'}), 404
                
            if user.user_type != 'provider':
                return jsonify({'error': 'User is not a service provider'}), 403
            
            # Get existing ServiceProvider record
            provider = ServiceProvider.query.filter_by(user_id=user_id).first()
            if not provider:
                return jsonify({'error': 'Provider profile not found'}), 404
            
            # Update provider profile fields
            if 'provider_name' in data:
                provider.provider_name = data['provider_name']
            if 'work_types' in data:
                provider.work_types = data['work_types'] if isinstance(data['work_types'], str) else ','.join(data['work_types'])
            if 'city' in data:
                provider.city = data['city']
            if 'service_radius' in data:
                provider.service_radius = int(data['service_radius'])
            if 'description' in data:
                provider.description = data['description']
            if 'experience_years' in data:
                provider.experience_years = float(data['experience_years'])
            if 'hourly_rate' in data:
                provider.hourly_rate = float(data['hourly_rate'])
            
            db.session.commit()
            
            return jsonify({
                'message': 'Profile updated successfully',
                'provider': provider.to_dict()
            }), 200
            
        except Exception as e:
            print(f"Error updating provider profile: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to update profile: {str(e)}'}), 500

    @app.route('/api/provider/services/<int:service_id>', methods=['PUT'])
    def update_provider_service():
        """Update an existing service"""
        try:
            data = request.get_json()
            service_id = data.get('service_id')
            provider_id = data.get('provider_id')
            
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get the service
            service = Service.query.get(service_id)
            if not service:
                return jsonify({'error': 'Service not found'}), 404
                
            # Verify the service belongs to this provider
            if service.provider_id != provider_id:
                return jsonify({'error': 'Unauthorized to update this service'}), 403
            
            # Update service fields
            if 'name' in data:
                service.name = data['name']
            if 'category' in data:
                service.category = data['category']
            if 'description' in data:
                service.description = data['description']
            if 'price' in data:
                service.price = float(data['price'])
            if 'duration' in data:
                service.duration = int(data['duration'])
            if 'location' in data:
                service.location = data['location']
            if 'image_url' in data:
                service.image_url = data['image_url']
            if 'availability' in data:
                availability = data['availability']
                if isinstance(availability, dict):
                    import json
                    availability = json.dumps(availability)
                service.availability = availability
            
            db.session.commit()
            
            return jsonify({
                'message': 'Service updated successfully',
                'service': service.to_dict()
            }), 200
            
        except Exception as e:
            print(f"Error updating service: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to update service: {str(e)}'}), 500

    @app.route('/api/provider/services/<int:service_id>', methods=['DELETE'])
    def delete_provider_service(service_id):
        """Delete a service"""
        try:
            provider_id = request.args.get('provider_id')
            
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get the service
            service = Service.query.get(service_id)
            if not service:
                return jsonify({'error': 'Service not found'}), 404
                
            # Verify the service belongs to this provider
            if service.provider_id != int(provider_id):
                return jsonify({'error': 'Unauthorized to delete this service'}), 403
            
            # Check if there are active bookings for this service
            active_bookings = Task.query.filter_by(
                service_id=service_id,
                status='pending'
            ).count()
            
            if active_bookings > 0:
                return jsonify({
                    'error': f'Cannot delete service with {active_bookings} active booking(s). Please complete or cancel them first.'
                }), 400
            
            # Delete the service
            db.session.delete(service)
            db.session.commit()
            
            return jsonify({
                'message': 'Service deleted successfully'
            }), 200
            
        except Exception as e:
            print(f"Error deleting service: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to delete service: {str(e)}'}), 500
    
    @app.route('/api/provider/profile/status', methods=['GET'])
    def get_provider_profile_status():
        """Get provider profile and approval status"""
        try:
            user_id = request.args.get('user_id')
            
            if not user_id:
                return jsonify({'error': 'User ID is required'}), 400
            
            provider = ServiceProvider.query.filter_by(user_id=user_id).first()
            if not provider:
                return jsonify({'error': 'Service provider profile not found'}), 404
            
            # Get user details
            user = User.query.get(user_id)
            provider_data = provider.to_dict()
            provider_data['user'] = user.to_dict() if user else {}
            
            # Add verification status details
            provider_data['verification_status'] = {
                'is_approved': provider.is_approved,
                'approval_requested': provider.approval_requested,
                'approval_requested_at': provider.approval_requested_at.isoformat() if provider.approval_requested_at else None,
                'approved_at': provider.approved_at.isoformat() if provider.approved_at else None,
                'rejection_reason': provider.rejection_reason if hasattr(provider, 'rejection_reason') else None
            }
            
            return jsonify({
                'provider': provider_data
            }), 200
            
        except Exception as e:
            print(f"Error fetching provider status: {str(e)}")
            return jsonify({'error': 'Failed to fetch profile status'}), 500
    
    @app.route('/api/provider/request-approval', methods=['POST'])
    def request_provider_approval():
        """Submit approval request for provider"""
        try:
            data = request.get_json()
            user_id = data.get('user_id')
            
            if not user_id:
                return jsonify({'error': 'User ID is required'}), 400
            
            # Check if provider exists and profile is completed
            provider = ServiceProvider.query.filter_by(user_id=user_id).first()
            if not provider:
                return jsonify({'error': 'Service provider profile not found'}), 404
                
            if not provider.profile_completed:
                return jsonify({'error': 'Please complete your profile before requesting approval'}), 400
                
            if provider.approval_requested:
                return jsonify({'error': 'Approval request already submitted'}), 400
            
            # Update provider status
            provider.approval_requested = True
            provider.approval_requested_at = datetime.utcnow()
            
            # Create approval request record
            approval_request = ProviderApprovalRequest(
                provider_id=provider.id,
                user_id=user_id,
                status='pending'
            )
            db.session.add(approval_request)
            db.session.commit()
            
            return jsonify({
                'message': 'Approval request submitted successfully',
                'status': 'pending'
            }), 200
            
        except Exception as e:
            print(f"Error submitting approval request: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to submit approval request: {str(e)}'}), 500
    
    # Admin Approval Management
    @app.route('/api/admin/approval-requests', methods=['GET'])
    def get_approval_requests():
        """Get all pending provider approval requests"""
        try:
            # Only fetch pending approval requests
            requests = db.session.query(
                ProviderApprovalRequest,
                ServiceProvider,
                User
            ).join(
                ServiceProvider, ProviderApprovalRequest.provider_id == ServiceProvider.id
            ).join(
                User, ProviderApprovalRequest.user_id == User.id
            ).filter(
                ProviderApprovalRequest.status == 'pending'  # Only pending requests
            ).order_by(ProviderApprovalRequest.requested_at.desc()).all()
            
            approval_requests = []
            for request, provider, user in requests:
                request_dict = request.to_dict()
                request_dict['provider'] = provider.to_dict()
                request_dict['user'] = user.to_dict()
                approval_requests.append(request_dict)
            
            return jsonify({
                'approval_requests': approval_requests
            }), 200
            
        except Exception as e:
            print(f"Error fetching approval requests: {str(e)}")
            return jsonify({'error': f'Failed to fetch approval requests: {str(e)}'}), 500
    
    @app.route('/api/admin/approval-requests/<int:request_id>', methods=['PUT'])
    def process_approval_request(request_id):
        """Process a provider approval request (approve or reject)"""
        try:
            data = request.get_json()
            action = data.get('action')  # 'approve' or 'reject'
            admin_id = data.get('admin_id')
            rejection_reason = data.get('rejection_reason', '')
            
            if action not in ['approve', 'reject']:
                return jsonify({'error': 'Invalid action. Must be approve or reject'}), 400
            
            # Get the approval request
            approval_request = ProviderApprovalRequest.query.get(request_id)
            if not approval_request:
                return jsonify({'error': 'Approval request not found'}), 404
            
            if approval_request.status != 'pending':
                return jsonify({'error': 'This request has already been processed'}), 400
            
            # Get the provider
            provider = ServiceProvider.query.get(approval_request.provider_id)
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Update the approval request
            approval_request.status = action + 'd'  # 'approved' or 'rejected'
            approval_request.processed_at = datetime.utcnow()
            approval_request.processed_by = admin_id
            
            if action == 'approve':
                # Approve the provider
                provider.is_approved = True
                provider.approved_at = datetime.utcnow()
                provider.approved_by = admin_id
                
                # Set suspension status to False when approving
                provider.is_suspended = False
                provider.suspension_start = None
                provider.suspension_end = None
                provider.suspension_reason = None
                
            elif action == 'reject':
                # Reject the provider
                provider.is_approved = False
                provider.approved_at = None
                provider.approved_by = None
                approval_request.rejection_reason = rejection_reason
                
                # Also reset approval_requested flag so they can reapply later if needed
                provider.approval_requested = False
            
            db.session.commit()
            
            return jsonify({
                'message': f'Provider request {action}d successfully',
                'approval_request': approval_request.to_dict()
            }), 200
            
        except Exception as e:
            db.session.rollback()
            print(f"Error processing approval request: {str(e)}")
            return jsonify({'error': f'Failed to process approval request: {str(e)}'}), 500
    
    @app.route('/api/admin/providers/<int:provider_id>', methods=['DELETE'])
    def remove_provider(provider_id):
        """Remove a service provider (admin only)"""
        try:
            data = request.get_json()
            admin_id = data.get('admin_id')
            
            if not admin_id:
                return jsonify({'error': 'Admin ID is required'}), 400
            
            # Verify admin user
            admin = User.query.get(admin_id)
            if not admin or admin.user_type != 'admin':
                return jsonify({'error': 'Unauthorized. Admin access required'}), 403
            
            # Get provider
            provider = ServiceProvider.query.get(provider_id)
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Get user
            user = User.query.get(provider.user_id)
            if user:
                user.user_type = 'customer'  # Convert back to customer
            
            # Delete related records
            # Delete approval requests
            ProviderApprovalRequest.query.filter_by(provider_id=provider_id).delete()
            
            # Delete services
            Service.query.filter_by(provider_id=provider.user_id).delete()
            
            # Delete provider record
            db.session.delete(provider)
            db.session.commit()
            
            return jsonify({
                'message': 'Provider removed successfully'
            }), 200
            
        except Exception as e:
            print(f"Error removing provider: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to remove provider: {str(e)}'}), 500
    
    @app.route('/api/work-types', methods=['GET'])
    def get_work_types():
        """Get available work types for providers"""
        work_types = [
            'Computer Services',
            'Plumbing',
            'Painting',
            'House Cleaning',
            'Carpentry',
            'Electrical Services',
            'HVAC Services',
            'Landscaping',
            'Home Repairs',
            'Interior Design',
            'Photography',
            'Tutoring',
            'Pet Care',
            'Moving Services',
            'Catering',
            'Beauty Services',
            'Fitness Training',
            'Music Lessons',
            'Web Development',
            'Graphic Design',
            'Auto Repair',
            'Roofing',
            'Flooring',
            'Pool Maintenance',
            'Security Services'
        ]
        
        return jsonify({
            'work_types': work_types
        }), 200

    # Customer-facing Provider Endpoints
    @app.route('/api/providers/profiles', methods=['GET'])
    def get_provider_profiles():
        """Get all approved provider profiles for customers"""
        try:
            # Get all approved providers with their user details and services
            providers = db.session.query(
                ServiceProvider,
                User
            ).join(
                User, ServiceProvider.user_id == User.id
            ).filter(
                ServiceProvider.is_approved == True,
                ServiceProvider.profile_completed == True
            ).all()
            
            result = []
            for provider, user in providers:
                # Get services for this provider
                services = Service.query.filter_by(provider_id=user.id).all()
                
                # Calculate actual average rating from reviews
                reviews = Review.query.filter_by(provider_id=provider.id).all()
                avg_rating = 0
                if reviews:
                    avg_rating = sum(review.rating for review in reviews) / len(reviews)
                    avg_rating = round(avg_rating, 1)
                else:
                    avg_rating = 0
                
                # Count completed bookings
                completed_bookings = Task.query.filter(
                    Task.service_id.in_([s.id for s in services]),
                    Task.status == 'completed'
                ).count()
                
                provider_data = {
                    'id': provider.id,
                    'user_id': user.id,
                    'provider_name': provider.provider_name,
                    'work_types': provider.work_types.split(',') if provider.work_types else [],
                    'city': provider.city,
                    'service_radius': provider.service_radius,
                    'description': provider.description,
                    'experience_years': provider.experience_years,
                    'hourly_rate': provider.hourly_rate,
                    'rating': avg_rating,
                    'total_bookings': completed_bookings,
                    'services_count': len(services),
                    'reviews_count': len(reviews),
                    'user': {
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'email': user.email,
                        'phone': user.phone,
                        'profile_image_url': user.profile_image_url
                    }
                }
                result.append(provider_data)
            
            return jsonify({
                'providers': result
            }), 200
            
        except Exception as e:
            print(f"Error fetching provider profiles: {str(e)}")
            return jsonify({'error': 'Failed to fetch provider profiles'}), 500

    @app.route('/api/providers/<int:provider_user_id>/services', methods=['GET'])
    def get_provider_services_for_customer(provider_user_id):
        """Get all services for a specific provider (customer view)"""
        try:
            # Get provider details
            provider = ServiceProvider.query.filter_by(user_id=provider_user_id).first()
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
                
            if not provider.is_approved:
                return jsonify({'error': 'Provider not approved'}), 403
            
            # Get user details
            user = User.query.get(provider_user_id)
            if not user:
                return jsonify({'error': 'Provider user not found'}), 404
            
            # Get all services for this provider
            services = Service.query.filter_by(provider_id=provider_user_id).all()
            
            # Calculate actual average rating from reviews
            reviews = Review.query.filter_by(provider_id=provider.id).all()
            avg_rating = 0
            if reviews:
                avg_rating = sum(review.rating for review in reviews) / len(reviews)
                avg_rating = round(avg_rating, 1)
            
            # Get reviews with customer details
            reviews_data = []
            for review in reviews:
                customer = User.query.get(review.customer_id)
                service = Service.query.get(review.service_id)
                if customer and service:
                    reviews_data.append({
                        'id': review.id,
                        'rating': review.rating,
                        'comment': review.comment,
                        'customer_name': f"{customer.first_name} {customer.last_name}",
                        'service_name': service.name,
                        'created_at': review.created_at.isoformat()
                    })
            
            # Format services data
            services_data = []
            for service in services:
                service_dict = service.to_dict()
                service_dict['provider_name'] = provider.provider_name
                service_dict['provider_phone'] = user.phone
                service_dict['provider_email'] = user.email
                services_data.append(service_dict)
            
            return jsonify({
                'provider': {
                    'id': provider.id,
                    'user_id': user.id,
                    'provider_name': provider.provider_name,
                    'description': provider.description,
                    'city': provider.city,
                    'rating': avg_rating,
                    'experience_years': provider.experience_years,
                    'reviews_count': len(reviews),
                    'user': {
                        'first_name': user.first_name,
                        'last_name': user.last_name,
                        'phone': user.phone,
                        'email': user.email,
                        'profile_image_url': user.profile_image_url
                    }
                },
                'services': services_data,
                'reviews': reviews_data
            }), 200
            
        except Exception as e:
            print(f"Error fetching provider services: {str(e)}")
            return jsonify({'error': 'Failed to fetch provider services'}), 500

    @app.route('/api/bookings/<int:booking_id>/status', methods=['PUT'])
    def update_booking_status(booking_id):
        """Update booking status (accept/decline by provider)"""
        try:
            data = request.get_json()
            new_status = data.get('status')
            provider_id = data.get('provider_id')
            decline_reason = data.get('decline_reason', '')
            
            if not new_status or not provider_id:
                return jsonify({'error': 'Status and provider ID are required'}), 400
            
            if new_status not in ['accepted', 'declined', 'completed', 'cancelled']:
                return jsonify({'error': 'Invalid status'}), 400
                
            # If declining, decline reason is mandatory
            if new_status == 'declined' and not decline_reason.strip():
                return jsonify({'error': 'Decline reason is required when declining an appointment'}), 400
            
            # Get booking
            booking = Task.query.get(booking_id)
            if not booking:
                return jsonify({'error': 'Booking not found'}), 404
            
            # Verify provider owns this service
            service = Service.query.get(booking.service_id)
            if not service or service.provider_id != provider_id:
                return jsonify({'error': 'Unauthorized to update this booking'}), 403
            
            # Update status
            booking.status = new_status
            if new_status == 'completed':
                booking.completed = True
            elif new_status == 'declined':
                booking.decline_reason = decline_reason
            
            db.session.commit()
            
            # Get updated booking details
            booking_dict = booking.to_dict()
            booking_dict['service_name'] = service.name
            booking_dict['service_price'] = service.price
            
            # Get customer details
            customer = User.query.get(booking.user_id)
            if customer:
                booking_dict['customer_name'] = f"{customer.first_name} {customer.last_name}"
                booking_dict['customer_phone'] = customer.phone
                booking_dict['customer_email'] = customer.email
            
            return jsonify({
                'message': 'Booking status updated successfully',
                'booking': booking_dict
            }), 200
            
        except Exception as e:
            print(f"Error updating booking status: {str(e)}")
            db.session.rollback()
            return jsonify({'error': 'Failed to update booking status'}), 500

    # Additional Admin Provider Management Endpoints
    @app.route('/api/admin/providers', methods=['GET'])
    def get_all_providers():
        """Get all approved providers for admin management"""
        try:
            # Get all approved providers with their user details
            providers = db.session.query(
                ServiceProvider,
                User
            ).join(
                User, ServiceProvider.user_id == User.id
            ).filter(
                ServiceProvider.is_approved == True,
                ServiceProvider.profile_completed == True
            ).order_by(ServiceProvider.created_at.desc()).all()
            
            result = []
            for provider, user in providers:
                # Get additional stats for each provider
                services_count = Service.query.filter_by(provider_id=user.id).count()
                bookings_count = Task.query.join(Service).filter(Service.provider_id == user.id).count()
                
                # Check if provider is currently suspended
                is_currently_suspended = False
                if provider.is_suspended and provider.suspension_end:
                    is_currently_suspended = datetime.utcnow() <= provider.suspension_end
                
                provider_data = provider.to_dict()
                provider_data['user'] = user.to_dict()
                provider_data['services_count'] = services_count
                provider_data['bookings_count'] = bookings_count
                provider_data['is_currently_suspended'] = is_currently_suspended
                
                result.append(provider_data)
            
            return jsonify({
                'providers': result
            }), 200
            
        except Exception as e:
            print(f"Error fetching providers: {str(e)}")
            return jsonify({'error': f'Failed to fetch providers: {str(e)}'}), 500

    @app.route('/api/admin/providers/<int:provider_id>/suspend', methods=['PUT'])
    def suspend_provider(provider_id):
        """Suspend a provider for specified days"""
        try:
            data = request.get_json()
            admin_id = data.get('admin_id')
            suspension_days = data.get('suspension_days')  # 2, 5, or 7 days
            suspension_reason = data.get('suspension_reason', '')
            
            if not admin_id:
                return jsonify({'error': 'Admin ID is required'}), 400
                
            if not suspension_days or suspension_days not in [2, 5, 7]:
                return jsonify({'error': 'Suspension days must be 2, 5, or 7'}), 400
            
            # Verify admin user
            admin = User.query.get(admin_id)
            if not admin or admin.user_type != 'admin':
                return jsonify({'error': 'Unauthorized. Admin access required'}), 403
            
            # Get provider
            provider = ServiceProvider.query.get(provider_id)
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Calculate suspension period
            suspension_start = datetime.utcnow()
            suspension_end = suspension_start + timedelta(days=suspension_days)
            
            # Update provider suspension status
            provider.is_suspended = True
            provider.suspension_start = suspension_start
            provider.suspension_end = suspension_end
            provider.suspension_reason = suspension_reason
            provider.suspended_by = admin_id
            
            db.session.commit()
            
            return jsonify({
                'message': f'Provider suspended for {suspension_days} days',
                'suspension_end': suspension_end.isoformat()
            }), 200
            
        except Exception as e:
            print(f"Error suspending provider: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to suspend provider: {str(e)}'}), 500

    @app.route('/api/admin/providers/<int:provider_id>/unsuspend', methods=['PUT'])
    def unsuspend_provider(provider_id):
        """Unsuspend a provider"""
        try:
            data = request.get_json()
            admin_id = data.get('admin_id')
            
            if not admin_id:
                return jsonify({'error': 'Admin ID is required'}), 400
            
            # Verify admin user
            admin = User.query.get(admin_id)
            if not admin or admin.user_type != 'admin':
                return jsonify({'error': 'Unauthorized. Admin access required'}), 403
            
            # Get provider
            provider = ServiceProvider.query.get(provider_id)
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Remove suspension
            provider.is_suspended = False
            provider.suspension_start = None
            provider.suspension_end = None
            provider.suspension_reason = None
            provider.suspended_by = None
            
            db.session.commit()
            
            return jsonify({
                'message': 'Provider suspension removed successfully'
            }), 200
            
        except Exception as e:
            print(f"Error unsuspending provider: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to unsuspend provider: {str(e)}'}), 500

    # Review System Endpoints
    @app.route('/api/reviews/create', methods=['POST'])
    def create_review():
        """Create a review for a completed service"""
        try:
            data = request.get_json()
            booking_id = data.get('booking_id')
            provider_id = data.get('provider_id')
            customer_id = data.get('customer_id')
            rating = data.get('rating')
            comment = data.get('comment', '')
            
            if not all([booking_id, provider_id, customer_id, rating]):
                return jsonify({'error': 'Missing required fields'}), 400
            
            if rating not in [1, 2, 3, 4, 5]:
                return jsonify({'error': 'Rating must be between 1 and 5'}), 400
            
            # Check if booking exists and is completed
            booking = Task.query.get(booking_id)
            if not booking or booking.status != 'completed':
                return jsonify({'error': 'Booking not found or not completed'}), 404
            
            # Check if review already exists
            existing_review = Review.query.filter_by(booking_id=booking_id).first()
            if existing_review:
                return jsonify({'error': 'Review already exists for this booking'}), 400
            
            # Get service_id from booking
            service_id = booking.service_id
            
            # Create review
            review = Review(
                booking_id=booking_id,
                provider_id=provider_id,
                customer_id=customer_id,
                service_id=service_id,
                rating=rating,
                comment=comment
            )
            
            db.session.add(review)
            db.session.commit()
            
            return jsonify({
                'message': 'Review created successfully',
                'review': review.to_dict()
            }), 201
            
        except Exception as e:
            print(f"Error creating review: {str(e)}")
            db.session.rollback()
            return jsonify({'error': 'Failed to create review'}), 500

    @app.route('/api/provider/reviews', methods=['GET'])
    def get_provider_reviews():
        """Get all reviews for a provider"""
        try:
            provider_id = request.args.get('provider_id')
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get provider's service provider record
            provider = ServiceProvider.query.filter_by(user_id=provider_id).first()
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Get reviews with customer and service details
            reviews = db.session.query(
                Review,
                User,
                Service
            ).join(
                User, Review.customer_id == User.id
            ).join(
                Service, Review.service_id == Service.id
            ).filter(
                Review.provider_id == provider.id
            ).order_by(Review.created_at.desc()).all()
            
            result = []
            for review, customer, service in reviews:
                review_data = review.to_dict()
                review_data['customer_name'] = f"{customer.first_name} {customer.last_name}"
                review_data['service_name'] = service.name
                result.append(review_data)
            
            return jsonify({
                'reviews': result
            }), 200
            
        except Exception as e:
            print(f"Error fetching provider reviews: {str(e)}")
            return jsonify({'error': 'Failed to fetch reviews'}), 500

    @app.route('/api/provider/completed-services', methods=['GET'])
    def get_completed_services():
        """Get detailed completed services for a provider"""
        try:
            provider_id = request.args.get('provider_id')
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get provider's services
            services = Service.query.filter_by(provider_id=provider_id).all()
            service_ids = [s.id for s in services]
            
            if not service_ids:
                return jsonify({'completed_services': []}), 200
            
            # Get completed bookings with customer and review details
            completed_bookings = db.session.query(
                Task,
                User,
                Service
            ).join(
                User, Task.user_id == User.id
            ).join(
                Service, Task.service_id == Service.id
            ).filter(
                Task.service_id.in_(service_ids),
                Task.status == 'completed'
            ).order_by(Task.due_date.desc().nullslast(), Task.created_at.desc()).all()
            
            result = []
            for booking, customer, service in completed_bookings:
                # Get review for this booking
                review = Review.query.filter_by(booking_id=booking.id).first()
                
                completed_service = {
                    'id': booking.id,
                    'service_name': service.name,
                    'customer_name': f"{customer.first_name} {customer.last_name}",
                    'customer_phone': customer.phone,
                    'date': booking.due_date.strftime('%Y-%m-%d') if booking.due_date else booking.created_at.strftime('%Y-%m-%d'),
                    'time': booking.due_date.strftime('%H:%M') if booking.due_date else booking.created_at.strftime('%H:%M'),
                    'status': booking.status
                }
                
                if review:
                    completed_service['rating'] = review.rating
                    completed_service['review_comment'] = review.comment
                
                result.append(completed_service)
            
            return jsonify({
                'completed_services': result
            }), 200
            
        except Exception as e:
            print(f"Error fetching completed services: {str(e)}")
            return jsonify({'error': 'Failed to fetch completed services'}), 500

    @app.route('/api/provider/services/<int:service_id>/reviews', methods=['GET'])
    def get_service_reviews(service_id):
        """Get all reviews for a specific service"""
        try:
            provider_id = request.args.get('provider_id')
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Verify service belongs to provider
            service = Service.query.filter_by(id=service_id, provider_id=provider_id).first()
            if not service:
                return jsonify({'error': 'Service not found or unauthorized'}), 404
            
            # Get reviews for this service with customer details
            reviews = db.session.query(
                Review,
                User
            ).join(
                User, Review.customer_id == User.id
            ).filter(
                Review.service_id == service_id
            ).order_by(Review.created_at.desc()).all()
            
            result = []
            for review, customer in reviews:
                review_data = review.to_dict()
                review_data['customer_name'] = f"{customer.first_name} {customer.last_name}"
                review_data['service_name'] = service.name
                result.append(review_data)
            
            return jsonify({
                'reviews': result,
                'service_name': service.name
            }), 200
            
        except Exception as e:
            print(f"Error fetching service reviews: {str(e)}")
            return jsonify({'error': 'Failed to fetch service reviews'}), 500

    @app.route('/api/provider/ratings-summary', methods=['GET'])
    def get_provider_ratings_summary():
        """Get comprehensive ratings summary for a provider"""
        try:
            provider_id = request.args.get('provider_id')
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get provider's service provider record
            provider = ServiceProvider.query.filter_by(user_id=provider_id).first()
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Get all reviews for this provider
            reviews = db.session.query(
                Review,
                User,
                Service
            ).join(
                User, Review.customer_id == User.id
            ).join(
                Service, Review.service_id == Service.id
            ).filter(
                Review.provider_id == provider.id
            ).order_by(Review.created_at.desc()).all()
            
            # Calculate overall statistics
            total_reviews = len(reviews)
            if total_reviews == 0:
                return jsonify({
                    'total_reviews': 0,
                    'average_rating': 0,
                    'rating_distribution': {1: 0, 2: 0, 3: 0, 4: 0, 5: 0},
                    'recent_reviews': [],
                    'service_ratings': {}
                }), 200
            
            # Calculate average rating
            total_rating = sum(review.rating for review, _, _ in reviews)
            average_rating = round(total_rating / total_reviews, 2)
            
            # Calculate rating distribution
            rating_distribution = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
            for review, _, _ in reviews:
                rating_distribution[review.rating] += 1
            
            # Get recent reviews (last 10)
            recent_reviews = []
            for review, customer, service in reviews[:10]:
                review_data = review.to_dict()
                review_data['customer_name'] = f"{customer.first_name} {customer.last_name}"
                review_data['service_name'] = service.name
                recent_reviews.append(review_data)
            
            # Get ratings per service
            service_ratings = {}
            for review, _, service in reviews:
                if service.id not in service_ratings:
                    service_ratings[service.id] = {
                        'service_name': service.name,
                        'total_reviews': 0,
                        'total_rating': 0,
                        'average_rating': 0,
                        'reviews': []
                    }
                
                service_ratings[service.id]['total_reviews'] += 1
                service_ratings[service.id]['total_rating'] += review.rating
                service_ratings[service.id]['reviews'].append({
                    'rating': review.rating,
                    'comment': review.comment,
                    'customer_name': f"{customer.first_name} {customer.last_name}",
                    'created_at': review.created_at.isoformat()
                })
            
            # Calculate average ratings for each service
            for service_id in service_ratings:
                service_data = service_ratings[service_id]
                service_data['average_rating'] = round(
                    service_data['total_rating'] / service_data['total_reviews'], 2
                )
            
            return jsonify({
                'total_reviews': total_reviews,
                'average_rating': average_rating,
                'rating_distribution': rating_distribution,
                'recent_reviews': recent_reviews,
                'service_ratings': service_ratings
            }), 200
            
        except Exception as e:
            print(f"Error fetching ratings summary: {str(e)}")
            return jsonify({'error': 'Failed to fetch ratings summary'}), 500

    @app.route('/api/provider/new-appointments', methods=['GET'])
    def get_new_appointments():
        """Get new/pending appointments for a provider"""
        try:
            provider_id = request.args.get('provider_id')
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get all services for this provider
            services = Service.query.filter_by(provider_id=provider_id).all()
            service_ids = [service.id for service in services] if services else []
            
            if not service_ids:
                return jsonify({'appointments': []}), 200
            
            # Get new/pending bookings for these services
            new_bookings = db.session.query(
                Task,
                User,
                Service
            ).join(
                User, Task.user_id == User.id
            ).join(
                Service, Task.service_id == Service.id
            ).filter(
                Task.service_id.in_(service_ids),
                Task.status.in_(['pending', 'accepted'])
            ).order_by(Task.created_at.desc()).all()
            
            result = []
            for booking, customer, service in new_bookings:
                appointment = {
                    'id': booking.id,
                    'service_id': service.id,
                    'service_name': service.name,
                    'customer_id': customer.id,
                    'customer_name': f"{customer.first_name} {customer.last_name}",
                    'customer_email': customer.email,
                    'customer_phone': customer.phone,
                    'customer_profile_image': customer.profile_image_url,
                    'date': booking.due_date.strftime('%Y-%m-%d') if booking.due_date else booking.created_at.strftime('%Y-%m-%d'),
                    'time': booking.due_date.strftime('%H:%M') if booking.due_date else booking.created_at.strftime('%H:%M'),
                    'status': booking.status,
                    'service_price': service.price,
                    'description': booking.description,
                    'created_at': booking.created_at.isoformat()
                }
                result.append(appointment)
            
            return jsonify({
                'appointments': result
            }), 200
            
        except Exception as e:
            print(f"Error fetching new appointments: {str(e)}")
            return jsonify({'error': 'Failed to fetch new appointments'}), 500

    # Payment System Routes
    @app.route('/api/payments/create', methods=['POST'])
    def create_payment():
        """Update payment for a booking with payment details"""
        try:
            data = request.get_json()
            booking_id = data.get('booking_id')
            customer_id = data.get('customer_id')
            payment_method = data.get('payment_method')
            
            # Payment method specific details
            card_holder_name = data.get('card_holder_name')
            card_number = data.get('card_number')
            card_expiry = data.get('card_expiry')
            card_cvv = data.get('card_cvv')
            upi_id = data.get('upi_id')
            cod_notes = data.get('cod_notes')
            
            if not all([booking_id, customer_id, payment_method]):
                return jsonify({'error': 'Missing required fields'}), 400
            
            if payment_method not in ['credit_card', 'upi', 'cash_on_delivery']:
                return jsonify({'error': 'Invalid payment method'}), 400
            
            # Get existing payment record
            payment = Payment.query.filter_by(booking_id=booking_id).first()
            if not payment:
                return jsonify({'error': 'Payment record not found. Please create booking first.'}), 404
            
            if payment.customer_id != customer_id:
                return jsonify({'error': 'Unauthorized'}), 403
            
            if payment.payment_status != 'pending':
                return jsonify({'error': 'Payment already processed'}), 400
            
            # Update payment record with payment method details
            payment.payment_method = payment_method
            
            # Add payment method specific details
            if payment_method == 'credit_card':
                if not all([card_holder_name, card_number, card_expiry, card_cvv]):
                    return jsonify({'error': 'Missing credit card details'}), 400
                payment.card_holder_name = card_holder_name
                payment.card_last_four = card_number[-4:] if card_number else None
            elif payment_method == 'upi':
                if not upi_id:
                    return jsonify({'error': 'UPI ID is required'}), 400
                payment.upi_id = upi_id
            elif payment_method == 'cash_on_delivery':
                payment.cod_notes = cod_notes
            
            # For non-COD payments, mark as successful immediately (simulate payment gateway)
            if payment_method in ['credit_card', 'upi']:
                payment.payment_status = 'successful'
                payment.paid_at = datetime.utcnow()
                payment.payment_gateway_response = f'Payment completed successfully via {payment_method} (simulated)'
                # Set admin status to pending for approval workflow
                payment.admin_status = 'pending'
            else:
                # For COD, mark as successful but admin status remains pending
                payment.payment_status = 'successful'
                payment.paid_at = datetime.utcnow()
                payment.admin_status = 'pending'
            
            # Update booking payment status
            booking = Task.query.get(payment.booking_id)
            if booking:
                booking.payment_status = 'paid'
            
            db.session.commit()
            
            return jsonify({
                'message': 'Payment processed successfully. Awaiting admin approval for fund release.',
                'payment': payment.to_dict()
            }), 201
            
        except Exception as e:
            print(f"Error processing payment: {str(e)}")
            db.session.rollback()
            return jsonify({'error': 'Failed to process payment'}), 500

    @app.route('/api/payments/<int:payment_id>/complete', methods=['PUT'])
    def complete_payment():
        """Complete a payment (simulate payment success)"""
        try:
            data = request.get_json()
            payment_id = request.view_args['payment_id']
            customer_id = data.get('customer_id')
            
            if not customer_id:
                return jsonify({'error': 'Customer ID is required'}), 400
            
            # Get payment
            payment = Payment.query.get(payment_id)
            if not payment:
                return jsonify({'error': 'Payment not found'}), 404
            
            if payment.customer_id != customer_id:
                return jsonify({'error': 'Unauthorized'}), 403
            
            if payment.payment_status != 'pending':
                return jsonify({'error': 'Payment already processed'}), 400
            
            # Update payment status to successful
            payment.payment_status = 'successful'
            payment.paid_at = datetime.utcnow()
            payment.payment_gateway_response = 'Payment completed successfully (simulated)'
            
            # Update booking payment status
            booking = Task.query.get(payment.booking_id)
            if booking:
                booking.payment_status = 'paid'
            
            db.session.commit()
            
            return jsonify({
                'message': 'Payment completed successfully',
                'payment': payment.to_dict()
            }), 200
            
        except Exception as e:
            print(f"Error completing payment: {str(e)}")
            db.session.rollback()
            return jsonify({'error': 'Failed to complete payment'}), 500

    @app.route('/api/payments/booking/<int:booking_id>', methods=['GET'])
    def get_payment_by_booking(booking_id):
        """Get payment details for a specific booking"""
        try:
            payment = Payment.query.filter_by(booking_id=booking_id).first()
            if not payment:
                return jsonify({'error': 'Payment not found'}), 404
            
            return jsonify({
                'payment': payment.to_dict()
            }), 200
            
        except Exception as e:
            print(f"Error fetching payment: {str(e)}")
            return jsonify({'error': 'Failed to fetch payment'}), 500

    @app.route('/api/provider/payments', methods=['GET'])
    def get_provider_payments():
        """Get all payments for a provider with admin status"""
        try:
            provider_id = request.args.get('provider_id')
            if not provider_id:
                return jsonify({'error': 'Provider ID is required'}), 400
            
            # Get provider's service provider record
            provider = ServiceProvider.query.filter_by(user_id=provider_id).first()
            if not provider:
                return jsonify({'error': 'Provider not found'}), 404
            
            # Get all payments for this provider (including pending admin approval)
            payments = db.session.query(
                Payment,
                Task,
                User,
                Service
            ).join(
                Task, Payment.booking_id == Task.id
            ).join(
                User, Payment.customer_id == User.id
            ).join(
                Service, Payment.service_id == Service.id
            ).filter(
                Payment.provider_id == provider.id,
                Payment.payment_status == 'successful'
            ).order_by(Payment.paid_at.desc()).all()
            
            result = []
            # Only count approved payments as actual earnings
            approved_earnings = 0
            pending_earnings = 0
            total_payments_count = 0
            
            for payment, booking, customer, service in payments:
                payment_data = payment.to_dict()
                payment_data['customer_name'] = f"{customer.first_name} {customer.last_name}"
                payment_data['customer_phone'] = customer.phone
                payment_data['service_name'] = service.name
                payment_data['booking_date'] = booking.due_date.strftime('%Y-%m-%d') if booking.due_date else booking.created_at.strftime('%Y-%m-%d')
                payment_data['booking_time'] = booking.due_date.strftime('%H:%M') if booking.due_date else booking.created_at.strftime('%H:%M')
                
                # Add admin status information
                payment_data['admin_status'] = payment.admin_status
                payment_data['admin_reason'] = payment.admin_reason
                payment_data['funds_released'] = payment.funds_released
                payment_data['admin_processed_at'] = payment.admin_processed_at.isoformat() if payment.admin_processed_at else None
                
                result.append(payment_data)
                total_payments_count += 1
                
                # Only include in earnings if admin approved
                if payment.admin_status == 'approved' and payment.funds_released:
                    approved_earnings += payment.amount
                elif payment.admin_status == 'pending':
                    pending_earnings += payment.amount
            
            # Total earnings should only be approved earnings until admin releases funds
            total_earnings = approved_earnings
            
            return jsonify({
                'payments': result,
                'total_earnings': total_earnings,  # Only approved earnings
                'approved_earnings': approved_earnings,
                'pending_earnings': pending_earnings,
                'total_payments': total_payments_count
            }), 200
            
        except Exception as e:
            print(f"Error fetching provider payments: {str(e)}")
            return jsonify({'error': 'Failed to fetch provider payments'}), 500

    @app.route('/api/customer/payments', methods=['GET'])
    def get_customer_payments():
        """Get all payments for a customer"""
        try:
            customer_id = request.args.get('customer_id')
            if not customer_id:
                return jsonify({'error': 'Customer ID is required'}), 400
            
            # Get all payments for this customer
            payments = db.session.query(
                Payment,
                Task,
                Service,
                User
            ).join(
                Task, Payment.booking_id == Task.id
            ).join(
                Service, Payment.service_id == Service.id
            ).join(
                User, Service.provider_id == User.id
            ).filter(
                Payment.customer_id == customer_id
            ).order_by(Payment.created_at.desc()).all()
            
            result = []
            for payment, booking, service, provider in payments:
                payment_data = payment.to_dict()
                payment_data['provider_name'] = f"{provider.first_name} {provider.last_name}"
                payment_data['service_name'] = service.name
                payment_data['booking_date'] = booking.due_date.strftime('%Y-%m-%d') if booking.due_date else booking.created_at.strftime('%Y-%m-%d')
                payment_data['booking_time'] = booking.due_date.strftime('%H:%M') if booking.due_date else booking.created_at.strftime('%H:%M')
                
                result.append(payment_data)
            
            return jsonify({
                'payments': result
            }), 200
            
        except Exception as e:
            print(f"Error fetching customer payments: {str(e)}")
            return jsonify({'error': 'Failed to fetch customer payments'}), 500

    # Admin Payment Management Routes
    @app.route('/api/admin/payments', methods=['GET'])
    def get_all_payments():
        """Get all payments for admin management"""
        try:
            # Get all payments with related booking, customer, provider, and service details
            # Using separate queries to avoid alias conflicts
            payments = db.session.query(Payment).filter(
                Payment.payment_status == 'successful'
            ).order_by(Payment.paid_at.desc()).all()
            
            result = []
            for payment in payments:
                # Get booking details
                booking = Task.query.get(payment.booking_id)
                if not booking:
                    continue
                    
                # Get customer details
                customer = User.query.get(payment.customer_id)
                if not customer:
                    continue
                    
                # Get service details
                service = Service.query.get(payment.service_id)
                if not service:
                    continue
                    
                # Get provider details
                provider_user = User.query.get(service.provider_id)
                if not provider_user:
                    continue
                    
                # Get provider business details
                provider = ServiceProvider.query.get(payment.provider_id)
                if not provider:
                    continue
                
                payment_data = payment.to_dict()
                payment_data['customer_name'] = f"{customer.first_name} {customer.last_name}"
                payment_data['customer_email'] = customer.email
                payment_data['customer_phone'] = customer.phone
                payment_data['provider_name'] = f"{provider_user.first_name} {provider_user.last_name}"
                payment_data['provider_business_name'] = provider.provider_name
                payment_data['service_name'] = service.name
                payment_data['service_category'] = service.category
                payment_data['booking_date'] = booking.due_date.strftime('%Y-%m-%d') if booking.due_date else booking.created_at.strftime('%Y-%m-%d')
                payment_data['booking_time'] = booking.due_date.strftime('%H:%M') if booking.due_date else booking.created_at.strftime('%H:%M')
                payment_data['booking_status'] = booking.status
                
                result.append(payment_data)
            
            return jsonify({
                'payments': result,
                'total_payments': len(result)
            }), 200
            
        except Exception as e:
            print(f"Error fetching admin payments: {str(e)}")
            import traceback
            traceback.print_exc()
            return jsonify({'error': 'Failed to fetch payments'}), 500

    @app.route('/api/admin/payments/<int:payment_id>/status', methods=['PUT'])
    def update_payment_status(payment_id):
        try:
            data = request.get_json()
            admin_id = data.get('admin_id')
            status = data.get('status')  # 'approve' or 'reject'
            rejection_reason = data.get('rejection_reason')  # Required for reject

            if not admin_id or not status:
                return jsonify({'error': 'Missing required fields'}), 400

            # Verify admin
            admin = User.query.filter_by(id=admin_id, user_type='admin').first()
            if not admin:
                return jsonify({'error': 'Unauthorized access'}), 401

            # Get payment
            payment = Payment.query.get(payment_id)
            if not payment:
                return jsonify({'error': 'Payment not found'}), 404

            # Check if payment has already been processed
            if payment.admin_processed_at:
                return jsonify({'error': 'Payment has already been processed'}), 400

            # Get associated booking
            booking = Task.query.get(payment.booking_id)
            if not booking:
                return jsonify({'error': 'Associated booking not found'}), 404

            # Check if service is completed
            if booking.status != 'completed':
                return jsonify({
                    'error': 'Work is still in progress',
                    'message': 'Cannot process payment until service provider marks the job as completed'
                }), 400

            # Handle status update based on approve/reject
            if status == 'approve':
                payment.payment_status = 'approved'
                payment.admin_status = 'approved'
                payment.funds_released = True
                payment.admin_reason = 'Payment approved and funds released to provider'
            elif status == 'reject':
                if not rejection_reason:
                    return jsonify({'error': 'Rejection reason is required'}), 400
                payment.payment_status = 'rejected'
                payment.admin_status = 'rejected'
                payment.funds_released = False
                payment.admin_reason = rejection_reason
            else:
                return jsonify({'error': 'Invalid status. Must be approve or reject'}), 400

            # Update common fields
            payment.admin_id = admin_id
            payment.admin_processed_at = datetime.utcnow()

            db.session.commit()

            return jsonify({
                'message': f'Payment {status}d successfully',
                'payment': {
                    'id': payment.id,
                    'payment_status': payment.payment_status,
                    'admin_status': payment.admin_status,
                    'admin_reason': payment.admin_reason,
                    'funds_released': payment.funds_released,
                    'admin_processed_at': payment.admin_processed_at.isoformat()
                }
            }), 200

        except Exception as e:
            print(f"Error updating payment status: {str(e)}")
            db.session.rollback()
            return jsonify({'error': f'Failed to update payment status: {str(e)}'}), 500

    @app.route('/api/admin/payments/stats', methods=['GET'])
    def get_payment_stats():
        """Get payment statistics for admin dashboard"""
        try:
            # Get payment statistics
            total_payments = Payment.query.filter(Payment.payment_status == 'successful').count()
            pending_approvals = Payment.query.filter(
                Payment.payment_status == 'successful',
                Payment.admin_status == 'pending'
            ).count()
            approved_payments = Payment.query.filter(Payment.admin_status == 'approved').count()
            rejected_payments = Payment.query.filter(Payment.admin_status == 'rejected').count()
            
            # Get total amount statistics
            total_amount = db.session.query(
                db.func.sum(Payment.amount)
            ).filter(Payment.payment_status == 'successful').scalar() or 0
            
            approved_amount = db.session.query(
                db.func.sum(Payment.amount)
            ).filter(Payment.admin_status == 'approved').scalar() or 0
            
            pending_amount = db.session.query(
                db.func.sum(Payment.amount)
            ).filter(
                Payment.payment_status == 'successful',
                Payment.admin_status == 'pending'
            ).scalar() or 0
            
            return jsonify({
                'stats': {
                    'total_payments': total_payments,
                    'pending_approvals': pending_approvals,
                    'approved_payments': approved_payments,
                    'rejected_payments': rejected_payments,
                    'total_amount': float(total_amount),
                    'approved_amount': float(approved_amount),
                    'pending_amount': float(pending_amount)
                }
            }), 200
            
        except Exception as e:
            print(f"Error fetching payment stats: {str(e)}")
            return jsonify({'error': 'Failed to fetch payment statistics'}), 500