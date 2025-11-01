import cv2
import numpy as np
from PIL import Image
import tensorflow as tf

class ImageProcessor:
    def __init__(self):
        self.target_size = (224, 224)
    
    def process_image(self, image_path):
        """Process image for analysis"""
        try:
            # Load image
            img = Image.open(image_path)
            
            # Convert to RGB if needed
            if img.mode != 'RGB':
                img = img.convert('RGB')
            
            # Resize
            img = img.resize(self.target_size)
            
            # Convert to array
            img_array = np.array(img)
            
            return img_array
        
        except Exception as e:
            print(f"Error processing image: {e}")
            return None
    
    def extract_features(self, image_path):
        """Extract features using transformer model"""
        try:
            # Load MobileNetV2 for feature extraction
            model = tf.keras.applications.MobileNetV2(
                input_shape=(224, 224, 3),
                include_top=False,
                weights='imagenet',
                pooling='avg'
            )
            
            # Process image
            img = self.process_image(image_path)
            if img is None:
                return None
            
            # Normalize
            img = img / 255.0
            img = np.expand_dims(img, axis=0)
            
            # Extract features
            features = model.predict(img, verbose=0)
            
            return features.flatten()
        
        except Exception as e:
            print(f"Error extracting features: {e}")
            return None
    
    def detect_objects(self, image_path):
        """Detect objects in image (simplified)"""
        try:
            img = cv2.imread(image_path)
            
            # Convert to grayscale
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Apply edge detection
            edges = cv2.Canny(gray, 50, 150)
            
            # Find contours
            contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            return len(contours)
        
        except Exception as e:
            print(f"Error detecting objects: {e}")
            return 0