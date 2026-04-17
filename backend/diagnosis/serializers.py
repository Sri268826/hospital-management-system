from rest_framework import serializers
from .models import DiagnosticTest

class DiagnosticTestSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.name', read_only=True)
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    
    class Meta:
        model = DiagnosticTest
        fields = ['id', 'patient', 'patient_name', 'doctor', 'doctor_name', 'test_name', 'result', 'status', 'test_fee', 'conducted_at', 'updated_at']
        read_only_fields = ['id', 'conducted_at', 'updated_at']

class DiagnosticTestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosticTest
        fields = ['patient', 'doctor', 'test_name', 'result', 'status', 'test_fee']
