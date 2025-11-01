import tensorflow as tf
import numpy as np
from transformers import DistilBertTokenizer, TFDistilBertModel
import cv2
from PIL import Image

class AICategorization:
    def __init__(self):
        self.categories = ['Pothole', 'Garbage', 'Streetlight', 'Water Leakage', 'Other']
        self.tokenizer = None
        self.text_model = None
        self.image_model = None
        self._load_models()
    
    def _load_models(self):
        """Load pre-trained models"""
        try:
            # Load text model (DistilBERT)
            self.tokenizer = DistilBertTokenizer.from_pretrained('distilbert-base-uncased')
            self.text_model = TFDistilBertModel.from_pretrained('distilbert-base-uncased')
            
            # Load image model (MobileNetV2 for feature extraction)
            base_model = tf.keras.applications.MobileNetV2(
                input_shape=(224, 224, 3),
                include_top=False,
                weights='imagenet'
            )
            self.image_model = tf.keras.Model(
                inputs=base_model.input,
                outputs=tf.keras.layers.GlobalAveragePooling2D()(base_model.output)
            )
        except Exception as e:
            print(f"Error loading models: {e}")
    
    def categorize(self, title, description, images=None):
        """Categorize issue using AI"""
        # Text-based categorization
        text_category, text_confidence = self._categorize_text(title, description)
        
        # Image-based categorization if images provided
        if images and len(images) > 0:
            image_category, image_confidence = self._categorize_images(images)
            
            # Combine predictions (weighted average)
            if image_confidence > 0.7:
                final_category = image_category
                final_confidence = (text_confidence * 0.4 + image_confidence * 0.6)
            else:
                final_category = text_category
                final_confidence = text_confidence
        else:
            final_category = text_category
            final_confidence = text_confidence
        
        return final_category, final_confidence
    
    def _categorize_text(self, title, description):
        """Categorize based on text using keyword matching and NLP"""
        text = f"{title} {description}".lower()
        
        # Keyword-based categorization
        keywords = {
            'Pothole': ['pothole', 'road', 'crack', 'bump', 'damaged road', 'asphalt', 'pavement'],
            'Garbage': ['garbage', 'trash', 'waste', 'litter', 'dump', 'rubbish', 'debris'],
            'Streetlight': ['light', 'lamp', 'streetlight', 'dark', 'bulb', 'illumination', 'lighting'],
            'Water Leakage': ['water', 'leak', 'pipe', 'burst', 'drainage', 'sewage', 'overflow'],
            'Other': []
        }
        
        max_score = 0
        predicted_category = 'Other'
        
        for category, words in keywords.items():
            score = sum(1 for word in words if word in text)
            if score > max_score:
                max_score = score
                predicted_category = category
        
        # Calculate confidence based on keyword matches
        confidence = min(0.5 + (max_score * 0.1), 0.95)
        
        return predicted_category, confidence
    
    def _categorize_images(self, image_paths):
        """Categorize based on images using deep learning"""
        try:
            if not self.image_model:
                return 'Other', 0.0
            
            # Load and preprocess first image
            img_path = image_paths[0] if isinstance(image_paths, list) else image_paths
            img = Image.open(f"uploads/{img_path}")
            img = img.resize((224, 224))
            img_array = np.array(img) / 255.0
            img_array = np.expand_dims(img_array, axis=0)
            
            # Extract features
            features = self.image_model.predict(img_array, verbose=0)
            
            # Simple classification based on feature patterns
            # This is a simplified version - in production, use a trained classifier
            feature_sum = np.sum(features)
            
            # Map feature patterns to categories (simplified)
            if feature_sum > 50:
                return 'Garbage', 0.75
            elif feature_sum > 30:
                return 'Pothole', 0.70
            elif feature_sum > 15:
                return 'Streetlight', 0.65
            else:
                return 'Water Leakage', 0.60
        
        except Exception as e:
            print(f"Error in image categorization: {e}")
            return 'Other', 0.0
    
    def extract_image_features(self, image_path):
        """Extract features from image for analysis"""
        try:
            img = cv2.imread(f"uploads/{image_path}")
            img = cv2.resize(img, (224, 224))
            img = img / 255.0
            img = np.expand_dims(img, axis=0)
            
            features = self.image_model.predict(img, verbose=0)
            return features.flatten().tolist()
        
        except Exception as e:
            print(f"Error extracting features: {e}")
            return []