from django.db import models
from patients.models import Patient

class Doctor(models.Model):
    name = models.CharField(max_length=100)
    password = models.CharField(max_length=128, default='test1234')
    specialization = models.CharField(max_length=100)
    qualification = models.CharField(max_length=200, blank=True)
    available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Dr. {self.name} ({self.specialization})"

    class Meta:
        ordering = ['name']


class DoctorNote(models.Model):
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='doctor_notes')
    doctor = models.ForeignKey(Doctor, on_delete=models.CASCADE, related_name='notes')
    notes = models.TextField()
    recommend_test = models.BooleanField(default=False)
    test_recommendation = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Note by Dr.{self.doctor.name} for {self.patient.name}"

    class Meta:
        ordering = ['-created_at']
