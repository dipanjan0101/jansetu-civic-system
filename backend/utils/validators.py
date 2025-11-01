import re
import validators as val

def validate_email(email):
    """Validate email format"""
    return val.email(email)

def validate_phone(phone):
    """Validate phone number"""
    pattern = r'^\+?1?\d{9,15}$'
    return re.match(pattern, phone) is not None

def validate_coordinates(latitude, longitude):
    """Validate geographic coordinates"""
    try:
        lat = float(latitude)
        lng = float(longitude)
        return -90 <= lat <= 90 and -180 <= lng <= 180
    except:
        return False

def validate_file_extension(filename, allowed_extensions):
    """Validate file extension"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in allowed_extensions