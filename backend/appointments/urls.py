from django.urls import path
from .views import AppointmentListView, PatientAppointmentsView, AppointmentDetailView

urlpatterns = [
    path('', AppointmentListView.as_view(), name='appointment-list'),
    path('patient/<int:patient_id>/', PatientAppointmentsView.as_view(), name='patient-appointments'),
    path('<int:pk>/', AppointmentDetailView.as_view(), name='appointment-detail'),
]
