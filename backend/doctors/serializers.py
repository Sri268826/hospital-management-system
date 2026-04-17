from rest_framework import serializers
from .models import Doctor, DoctorNote

class DoctorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Doctor
        fields = ['id', 'name', 'specialization', 'qualification', 'available', 'created_at']
        read_only_fields = ['id', 'created_at']

class DoctorNoteSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.name', read_only=True)
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    
    class Meta:
        model = DoctorNote
        fields = ['id', 'patient', 'patient_name', 'doctor', 'doctor_name', 'notes', 'recommend_test', 'test_recommendation', 'created_at']
        read_only_fields = ['id', 'created_at']

class DoctorNoteCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorNote
        fields = ['patient', 'doctor', 'notes', 'recommend_test', 'test_recommendation']
