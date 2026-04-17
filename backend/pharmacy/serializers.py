from rest_framework import serializers
from .models import Prescription

class PrescriptionSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.name', read_only=True)
    
    class Meta:
        model = Prescription
        fields = ['id', 'patient', 'doctor', 'doctor_name', 'medicine_name', 'dosage', 'duration', 'instructions', 'created_at']
        read_only_fields = ['id', 'created_at']

class PrescriptionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Prescription
        fields = ['patient', 'doctor', 'medicine_name', 'dosage', 'duration', 'instructions']
