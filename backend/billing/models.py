from django.db import models
from patients.models import Patient

class Bill(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('paid', 'Paid')]
    
    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='bills')
    consultation_fee = models.DecimalField(max_digits=8, decimal_places=2, default=500.00)
    lab_charges = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    medicine_cost = models.DecimalField(max_digits=8, decimal_places=2, default=0.00)
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        self.total = self.consultation_fee + self.lab_charges + self.medicine_cost
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Bill for {self.patient.name} - ₹{self.total}"

    class Meta:
        ordering = ['-created_at']
