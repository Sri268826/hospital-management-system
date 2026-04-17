from django.urls import path
from .views import DoctorListView, PatientHistoryView, AddDoctorNoteView, AddPrescriptionView, AdminStatsView

urlpatterns = [
    path('', DoctorListView.as_view(), name='doctor-list'),
    path('patient/<int:patient_id>/', PatientHistoryView.as_view(), name='patient-history'),
    path('notes/', AddDoctorNoteView.as_view(), name='add-note'),
    path('prescriptions/', AddPrescriptionView.as_view(), name='add-prescription'),
    path('stats/', AdminStatsView.as_view(), name='admin-stats'),
]
