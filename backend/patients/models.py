from django.db import models

class Patient(models.Model):
    GENDER_CHOICES = [('M', 'Male'), ('F', 'Female'), ('O', 'Other')]
    
    patient_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=100)
    password = models.CharField(max_length=128, default='password123')
    age = models.IntegerField()
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    contact = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    token_number = models.PositiveIntegerField(unique=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.token_number:
            last = Patient.objects.order_by('-token_number').first()
            self.token_number = (last.token_number + 1) if last and last.token_number else 1001
        super().save(*args, **kwargs)

    def __str__(self):
        return f"P{self.patient_id:04d} - {self.name}"

    class Meta:
        ordering = ['-created_at']
