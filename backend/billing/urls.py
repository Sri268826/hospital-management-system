from django.urls import path
from .views import PatientBillView

urlpatterns = [
    path('<int:patient_id>/', PatientBillView.as_view(), name='patient-bill'),
]
