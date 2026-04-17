from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Prescription
from .serializers import PrescriptionSerializer, PrescriptionCreateSerializer
from patients.models import Patient


class PatientPrescriptionsView(APIView):
    def get(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        prescriptions = Prescription.objects.filter(patient=patient)
        return Response({
            'patient_id': patient.patient_id,
            'patient_name': patient.name,
            'token_number': patient.token_number,
            'prescriptions': PrescriptionSerializer(prescriptions, many=True).data,
        })

    def post(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        data = request.data.copy()
        data['patient'] = patient.patient_id
        serializer = PrescriptionCreateSerializer(data=data)
        if serializer.is_valid():
            prescription = serializer.save()
            return Response(PrescriptionSerializer(prescription).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
