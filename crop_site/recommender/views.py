from django.shortcuts import render, redirect
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import login as auth_login  # Renamed to avoid conflict
from django.contrib.auth.decorators import login_required
from django.contrib.auth import authenticate
from django.contrib import messages
from django.views.decorators.csrf import csrf_protect
from django.contrib.auth import logout as auth_logout
from django.views.decorators.http import require_http_methods
from django.contrib.auth.models import User
from django.utils import timezone

from django.shortcuts import render
from django.http import JsonResponse
import numpy as np
from .ml_model.loader import load_crop_model


from django.core.mail import send_mail
from django.conf import settings
import logging



# Check if Prediction/Predection model exists
try:
    from .models import Predection
    HAS_PREDICTION_MODEL = True
except ImportError:
    try:
        from .models import Prediction
        HAS_PREDICTION_MODEL = True
    except ImportError:
        HAS_PREDICTION_MODEL = False

def home(request):
    total_users = 0
    total_predictions = 0
    
    try:
        total_users = User.objects.count()
    except:
        pass
    
    # Always use Predection model (with typo)
    try:
        from .models import Predection
        total_predictions = Predection.objects.count()
        print(f"Home: Found {total_predictions} predictions in Predection model")
    except Exception as e:
        print(f"Home: Error loading predictions: {e}")
        total_predictions = 0
    
    context = {
        'total_users': total_users,
        'total_predictions': total_predictions,
    }
    return render(request, 'home.html', context)

def base(request):
    return render(request, 'base.html')

def about(request):
    return render(request, 'about.html')



logger = logging.getLogger(__name__)

def contact(request):
    if request.method == 'POST':
        try:
            # Get form data
            name = request.POST.get('name', '').strip()
            email = request.POST.get('email', '').strip()
            phone = request.POST.get('phone', '').strip()
            subject = request.POST.get('subject', '').strip()
            message = request.POST.get('message', '').strip()
            
            # print(f"\n=== CONTACT FORM SUBMISSION ===")
            # print(f"Name: {name}")
            # print(f"Email: {email}")
            # print(f"Phone: {phone}")
            # print(f"Subject: {subject}")
            # print(f"Message: {message}")
            
            # Handle file upload
            attachment = None
            attachment_name = None
            
            if 'attachment' in request.FILES:
                uploaded_file = request.FILES['attachment']
                attachment = uploaded_file
                attachment_name = uploaded_file.name
                print(f"📎 File uploaded: {attachment_name} ({uploaded_file.size} bytes)")
            
            # Basic validation
            if not name or not email or not subject or not message:
                messages.error(request, 'Please fill in all required fields.')
                return render(request, 'contact.html')
            
            # SAVE TO DATABASE
            from .models import ContactMessage
            contact_msg = ContactMessage.objects.create(
                name=name,
                email=email,
                phone=phone if phone else None,
                subject=subject,
                message=message,
                attachment=attachment,
                attachment_name=attachment_name
            )
            
            print(f"✅ Saved to database with ID: {contact_msg.id}")
            print(f"✅ Message saved: {message[:100]}...")
            if attachment_name:
                print(f"✅ File saved: {attachment_name}")
            
            # Store in session for confirmation page (optional)
            request.session['last_contact'] = {
                'name': name,
                'subject': subject,
                'timestamp': contact_msg.created_at.isoformat()
            }
            
            messages.success(request, 
                f'Thank you {name}! Your message about "{subject}" has been sent successfully.')
            
            # Redirect to same page to show success message
            return redirect('contact')
            
        except Exception as e:
            print(f"❌ Contact form error: {e}")
            import traceback
            traceback.print_exc()
            messages.error(request, f'An error occurred: {str(e)}')
            return render(request, 'contact.html')
    
    # GET request - show contact form
    # Check if we have a success message from previous submission
    last_contact = request.session.get('last_contact', None)
    if last_contact:
        print(f"Last contact from session: {last_contact}")
        # Clear it after displaying
        del request.session['last_contact']
    
    return render(request, 'contact.html')


def signup(request):
    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            auth_login(request, user)  # Use the renamed import
            messages.success(request, f'Account created for {user.username}!')
            return redirect('home')
    else:
        form = UserCreationForm()
    
    return render(request, 'signup.html', {'form': form})

@login_required
def profile(request):
    return render(request, 'profile.html')

@csrf_protect
def user_login(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        
        # Simple authentication
        user = authenticate(request, username=username, password=password)
        
        if user is not None:
            auth_login(request, user)
            messages.success(request, f'Welcome back, {user.username}!')
            return redirect('home')
        else:
            messages.error(request, 'Invalid username or password')
            return render(request, 'login.html')  # Return with error
    
    # GET request - show login form
    return render(request, 'login.html')

@require_http_methods(["GET", "POST"])
def logout_view(request):
    if request.method == 'POST':
        auth_logout(request)
        messages.success(request, 'You have been successfully logged out!')
        return redirect('home')
    return redirect('home')


# def predict(request):
#     return render(request, 'predict.html')    
    

# recommender/views.py - Update only the predict_crop function

# ... (keep all other imports and functions) ...

# Load model
crop_model = load_crop_model()

def predict_crop(request):
    if request.method == 'POST':
        try:
            # Get data from form
            N = float(request.POST.get('N', 0))
            P = float(request.POST.get('P', 0))
            K = float(request.POST.get('K', 0))
            temperature = float(request.POST.get('temperature', 0))
            humidity = float(request.POST.get('humidity', 0))
            ph = float(request.POST.get('ph', 0))
            rainfall = float(request.POST.get('rainfall', 0))
            
            print(f"\n=== PREDICTION REQUEST ===")
            print(f"Inputs: N={N}, P={P}, K={K}, temp={temperature}, humidity={humidity}, ph={ph}, rainfall={rainfall}")
            
            # Check if model is loaded
            if crop_model is None:
                print("❌ Model not loaded!")
                return JsonResponse({
                    'status': 'error',
                    'message': 'Model not loaded. Check server logs.'
                })
            
            print(f"Model type: {type(crop_model)}")
            
            # Prepare input
            features = [[K, N, P, temperature, humidity, ph, rainfall]]
            
            # Make prediction
            try:
                prediction = crop_model.predict(features)
                predicted_crop = prediction[0]
                print(f"✅ Prediction: {predicted_crop}")
                
                # ===== SAVE TO DATABASE =====
                try:
                    # Check if user is authenticated
                    user = request.user if request.user.is_authenticated else None
                    
                    # Save to Predection model (note the spelling and field name)
                    Predection.objects.create(
                        user=user,
                        N=N,
                        P=P,
                        K=K,
                        temperature=temperature,
                        humidity=humidity,
                        ph=ph,
                        rainfall=rainfall,
                        predicted_label=predicted_crop  # Field is predicted_label, not predicted_crop
                    )
                    print(f"✅ Saved prediction to database")
                    
                    # Update prediction count for immediate display
                    global total_predictions
                    if 'total_predictions' in globals():
                        total_predictions = Predection.objects.count()
                        print(f"✅ Total predictions now: {total_predictions}")
                        
                except Exception as save_error:
                    print(f"⚠ Could not save prediction to database: {save_error}")
                # ===== END SAVE =====
                
                return JsonResponse({
                    'status': 'success',
                    'prediction': str(predicted_crop)
                })
                
            except Exception as predict_error:
                print(f"❌ Prediction failed: {predict_error}")
                return JsonResponse({
                    'status': 'error',
                    'message': f'Prediction failed: {str(predict_error)}'
                })
            
        except Exception as e:
            print(f"❌ Overall error: {e}")
            import traceback
            traceback.print_exc()
            return JsonResponse({
                'status': 'error',
                'message': f'Error: {str(e)}'
            })
    
    # GET request - show form
    return render(request, 'predict.html')


@login_required(login_url='/login/')
def crop_analysis(request):
    return render(request, 'crop_analysis.html')


def guide(request):
    
    return render(request, 'guide.html')


@login_required
def profile(request):
    """User profile page with stats and predictions"""
    from .models import Predection
    
    # Get user's predictions
    predictions = Predection.objects.filter(user=request.user).order_by('-created_at')
    prediction_count = predictions.count()
    
    # Calculate success rate (placeholder - you can implement actual logic)
    success_rate = min(95, 70 + (prediction_count * 2))  # Example calculation
    
    # Find most predicted crop
    if prediction_count > 0:
        from django.db.models import Count
        favorite_crop = predictions.values('predicted_label').annotate(
            count=Count('predicted_label')
        ).order_by('-count').first()
        favorite_crop = favorite_crop['predicted_label'] if favorite_crop else "N/A"
        
        # Get top 5 crops
        top_crops = predictions.values('predicted_label').annotate(
            count=Count('predicted_label')
        ).order_by('-count')[:5]
        
        # Calculate percentages
        total = prediction_count
        for crop in top_crops:
            crop['percentage'] = (crop['count'] / total) * 100
        
        # Count unique crops
        unique_crops = predictions.values('predicted_label').distinct().count()
    else:
        favorite_crop = "N/A"
        top_crops = []
        unique_crops = 0
    
    # Calculate activity score (example calculation)
    days_since_join = (timezone.now() - request.user.date_joined).days
    activity_score = min(100, int((prediction_count * 10) + (days_since_join / 10)))
    
    # Get recent predictions (last 5)
    recent_predictions = predictions[:5]
    
    context = {
        'prediction_count': prediction_count,
        'success_rate': success_rate,
        'favorite_crop': favorite_crop,
        'top_crops': top_crops,
        'unique_crops': unique_crops,
        'activity_score': activity_score,
        'recent_predictions': recent_predictions,
    }
    
    return render(request, 'profile.html', context)



@login_required
def history(request):
    """User prediction history page"""
    from .models import Predection
    from django.core.paginator import Paginator
    from django.db.models import Count
    import json
    
    # Get user's predictions
    predictions = Predection.objects.filter(user=request.user).order_by('-created_at')
    
    # Statistics
    total_predictions = predictions.count()
    unique_crops = predictions.values('predicted_label').distinct().count()
    
    # Calculate active months
    from django.db.models.functions import TruncMonth
    active_months = predictions.annotate(
        month=TruncMonth('created_at')
    ).values('month').distinct().count()
    
    # Get crop list for filter
    crop_list = list(predictions.values_list('predicted_label', flat=True).distinct())
    
    # Pagination
    paginator = Paginator(predictions, 10)  # Show 10 per page
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)
    
    # Prepare data for charts (if there are predictions)
    chart_data = {}
    if total_predictions > 0:
        # Crop distribution
        crop_distribution = predictions.values('predicted_label').annotate(
            count=Count('predicted_label')
        ).order_by('-count')[:10]
        
        chart_data['crop_labels'] = json.dumps([c['predicted_label'] for c in crop_distribution])
        chart_data['crop_counts'] = json.dumps([c['count'] for c in crop_distribution])
        
        # Monthly activity (current year)
        from django.utils import timezone
        from datetime import datetime
        current_year = timezone.now().year
        
        monthly_counts = [0] * 12
        for pred in predictions.filter(created_at__year=current_year):
            month = pred.created_at.month - 1  # Convert to 0-indexed
            monthly_counts[month] += 1
        
        chart_data['monthly_data'] = json.dumps(monthly_counts)
        
        # Parameter trends (last 10 predictions)
        recent_preds = predictions[:10]
        chart_data['date_labels'] = json.dumps([
            pred.created_at.strftime('%b %d') for pred in recent_preds
        ])
        chart_data['n_values'] = json.dumps([pred.N for pred in recent_preds])
        chart_data['p_values'] = json.dumps([pred.P for pred in recent_preds])
        chart_data['k_values'] = json.dumps([pred.K for pred in recent_preds])
    
    context = {
        'predictions': page_obj,
        'total_predictions': total_predictions,
        'unique_crops': unique_crops,
        'active_months': active_months,
        'crop_list': crop_list,
        **chart_data
    }
    
    return render(request, 'history.html', context)