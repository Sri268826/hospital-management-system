from rest_framework import serializers
from .models import Bill

class BillSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.name', read_only=True)
    patient_token = serializers.IntegerField(source='patient.token_number', read_only=True)
    
    class Meta:
        model = Bill
        fields = ['id', 'patient', 'patient_name', 'patient_token', 'consultation_fee', 'lab_charges', 'medicine_cost', 'total', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'total', 'created_at', 'updated_at']

class BillCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bill
        fields = ['patient', 'consultation_fee', 'lab_charges', 'medicine_cost', 'status']
