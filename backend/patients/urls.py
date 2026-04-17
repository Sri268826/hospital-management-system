from django.urls import path
from .views import PatientRegisterView, PatientDetailView, PatientListView, PatientSearchView

urlpatterns = [
    path('register/', PatientRegisterView.as_view(), name='patient-register'),
    path('list/', PatientListView.as_view(), name='patient-list'),
    path('search/', PatientSearchView.as_view(), name='patient-search'),
    path('<int:patient_id>/', PatientDetailView.as_view(), name='patient-detail'),
]
