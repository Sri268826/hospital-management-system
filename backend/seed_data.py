import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hospital_project.settings')
django.setup()

from doctors.models import Doctor

doctors = [
    {'name': 'Arjun Sharma', 'specialization': 'General Physician', 'qualification': 'MBBS, MD', 'available': True},
    {'name': 'Priya Iyer', 'specialization': 'Cardiologist', 'qualification': 'MBBS, DM Cardiology', 'available': True},
    {'name': 'Ravi Kumar', 'specialization': 'Orthopedic Surgeon', 'qualification': 'MBBS, MS Ortho', 'available': True},
    {'name': 'Sunita Rao', 'specialization': 'Pediatrician', 'qualification': 'MBBS, DCH', 'available': True},
    {'name': 'Venkat Nair', 'specialization': 'Dermatologist', 'qualification': 'MBBS, DVD', 'available': False},
    {'name': 'Meena Ghosh', 'specialization': 'Neurologist', 'qualification': 'MBBS, DM Neurology', 'available': True},
]

for d in doctors:
    Doctor.objects.get_or_create(name=d['name'], defaults=d)
    print(f"Added Dr. {d['name']}")

print(f"\nTotal doctors: {Doctor.objects.count()}")
