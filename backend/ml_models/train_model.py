import tensorflow as tf
from tensorflow import keras
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import json

def create_issue_classifier():
    """Create and train issue classification model"""
    
    # Sample training data (in production, use real dataset)
    data = {
        'text': [
            'large pothole on main road', 'broken road with cracks',
            'garbage overflow on street', 'trash not collected',
            'streetlight not working', 'dark street no lights',
            'water leaking from pipe', 'burst water main',
            'damaged sidewalk', 'overflowing bin'
        ],
        'category': [
            'Pothole', 'Pothole',
            'Garbage', 'Garbage',
            'Streetlight', 'Streetlight',
            'Water Leakage', 'Water Leakage',
            'Other', 'Garbage'
        ]
    }
    
    df = pd.DataFrame(data)
    
    # Encode labels
    le = LabelEncoder()
    y = le.fit_transform(df['category'])
    
    # Create simple features (bag of words)
    # In production, use word embeddings or transformer models
    vocab = set(' '.join(df['text']).split())
    vocab_dict = {word: i for i, word in enumerate(vocab)}
    
    X = np.zeros((len(df), len(vocab)))
    for i, text in enumerate(df['text']):
        for word in text.split():
            if word in vocab_dict:
                X[i, vocab_dict[word]] = 1
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)
    
    # Create model
    model = keras.Sequential([
        keras.layers.Dense(64, activation='relu', input_shape=(len(vocab),)),
        keras.layers.Dropout(0.3),
        keras.layers.Dense(32, activation='relu'),
        keras.layers.Dense(len(le.classes_), activation='softmax')
    ])
    
    model.compile(
        optimizer='adam',
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Train model
    model.fit(X_train, y_train, epochs=50, batch_size=4, validation_split=0.2, verbose=0)
    
    # Evaluate
    test_loss, test_acc = model.evaluate(X_test, y_test, verbose=0)
    print(f'Test accuracy: {
        print(f'Test accuracy: {test_acc:.4f}')
    
    # Save model
    model.save('ml_models/issue_classifier.h5')
    
    # Save configuration
    config = {
        'categories': le.classes_.tolist(),
        'vocab': vocab_dict,
        'input_shape': len(vocab)
    }
    
    with open('ml_models/model_config.json', 'w') as f:
        json.dump(config, f)
    
    print('Model saved successfully!')
    return model

if __name__ == '__main__':
    create_issue_classifier()