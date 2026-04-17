from django.db import models
from patients.models import Patient
from doctors.models import Doctor

class DiagnosticTest(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('completed', 'Completed')]
    
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='diagnostic_tests')
    doctor = models.ForeignKey(Doctor, on_delete=models.SET_NULL, null=True, blank=True, related_name='diagnostic_tests')
    test_name = models.CharField(max_length=200)
    result = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    test_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    conducted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.test_name} for {self.patient.name}"

    class Meta:
        ordering = ['-conducted_at']
