from django.contrib import admin
from django.urls import path, include
from .views import LoginView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/login/', LoginView.as_view(), name='api-login'),
    path('api/patients/', include('patients.urls')),
    path('api/doctors/', include('doctors.urls')),
    path('api/pharmacy/', include('pharmacy.urls')),
    path('api/diagnosis/', include('diagnosis.urls')),
    path('api/billing/', include('billing.urls')),
    path('api/appointments/', include('appointments.urls')),
]
