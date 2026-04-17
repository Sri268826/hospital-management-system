from django.urls import path
from .views import PatientDiagnosisView, UpdateDiagnosticTestView

urlpatterns = [
    path('<int:patient_id>/', PatientDiagnosisView.as_view(), name='patient-diagnosis'),
    path('test/<int:test_id>/', UpdateDiagnosticTestView.as_view(), name='update-test'),
]
