# recommender/ml_model/model_loader.py
import joblib
import os

def load_crop_model():
    """Load the crop recommendation model"""
    try:
        current_dir = os.path.dirname(__file__)
        model_path = os.path.join(current_dir, 'crop_recommendation_model.pkl')
        
        print(f"Loading model from: {model_path}")
        
        if not os.path.exists(model_path):
            print(f"ERROR: Model file not found")
            return None
        
        # Load the data
        loaded_data = joblib.load(model_path)
        print(f"Loaded type: {type(loaded_data)}")
        
        # Check if it's a dictionary
        if isinstance(loaded_data, dict):
            print(f"Dictionary keys: {list(loaded_data.keys())}")
            
            # Try to find the model in common keys
            model_keys = ['model', 'classifier', 'clf', 'estimator', 'predictor', 'regressor']
            
            for key in model_keys:
                if key in loaded_data:
                    model = loaded_data[key]
                    if hasattr(model, 'predict'):
                        print(f"✓ Found model at key: '{key}'")
                        print(f"  Model type: {type(model)}")
                        
                        # Check if it's a scikit-learn model
                        if hasattr(model, 'classes_'):
                            print(f"  Model classes: {model.classes_}")
                            print(f"  Number of classes: {len(model.classes_)}")
                        
                        return model
            
            # If no standard key, look for any object with predict
            for key, value in loaded_data.items():
                if hasattr(value, 'predict'):
                    print(f"✓ Found model at key: '{key}'")
                    print(f"  Model type: {type(value)}")
                    return value
            
            print("❌ ERROR: Dictionary loaded but no model found!")
            print("   Available items in dictionary:")
            for key, value in loaded_data.items():
                print(f"   - '{key}': {type(value)}")
            return None
        
        # If it's not a dictionary, check if it's a model
        elif hasattr(loaded_data, 'predict'):
            print("✓ Loaded model object directly")
            print(f"  Model type: {type(loaded_data)}")
            return loaded_data
        
        else:
            print(f"❌ ERROR: Loaded unknown type: {type(loaded_data)}")
            return None
            
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
        return None