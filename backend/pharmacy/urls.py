from django.urls import path
from .views import PatientPrescriptionsView

urlpatterns = [
    path('<int:patient_id>/', PatientPrescriptionsView.as_view(), name='patient-prescriptions'),
]
