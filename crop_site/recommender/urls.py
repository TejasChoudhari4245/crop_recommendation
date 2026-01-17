
from django.urls import path
from .views import home,about,base
from django.contrib.auth import views as auth_views
from . import views
urlpatterns = [
    
    path('',home,name='home'),
    path('base/',base,name='base'),
    path('about/',about,name='about'),
    path('contact/', views.contact, name='contact'),
    
    # Authentication
    
    path('signup/', views.signup, name='signup'),
    path('login/', views.user_login, name='login'),  # ← Changed to user_login
    path('logout/', auth_views.LogoutView.as_view(next_page='home'), name='logout'),
    # path('predict/', views.predict, name='predict'),
    path('predict/', views.predict_crop, name='predict_crop'),
    
    # Protected pages
    path('profile/', views.profile, name='profile'),

    path('crop_analysis/', views.crop_analysis, name='crop_analysis'),

    path('guide/', views.guide, name='guide'),

    path('profile/', views.profile, name='profile'),

    path('history/', views.history, name='history'),
]
