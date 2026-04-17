from rest_framework import serializers
from .models import Patient

class PatientSerializer(serializers.ModelSerializer):
    gender_display = serializers.CharField(source='get_gender_display', read_only=True)
    
    class Meta:
        model = Patient
        fields = ['patient_id', 'name', 'password', 'age', 'gender', 'gender_display', 'contact', 'address', 'token_number', 'created_at']
        read_only_fields = ['patient_id', 'token_number', 'created_at']
        extra_kwargs = {
            'password': {'write_only': True}
        }

class PatientListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = ['patient_id', 'name', 'age', 'gender', 'token_number', 'created_at']
