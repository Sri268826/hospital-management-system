from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import DiagnosticTest
from .serializers import DiagnosticTestSerializer, DiagnosticTestCreateSerializer
from patients.models import Patient


class PatientDiagnosisView(APIView):
    def get(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        tests = DiagnosticTest.objects.filter(patient=patient)
        return Response({
            'patient_id': patient.patient_id,
            'patient_name': patient.name,
            'token_number': patient.token_number,
            'diagnostic_tests': DiagnosticTestSerializer(tests, many=True).data,
        })

    def post(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        data = request.data.copy()
        data['patient'] = patient.patient_id
        serializer = DiagnosticTestCreateSerializer(data=data)
        if serializer.is_valid():
            test = serializer.save()
            return Response(DiagnosticTestSerializer(test).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UpdateDiagnosticTestView(APIView):
    def patch(self, request, test_id):
        try:
            test = DiagnosticTest.objects.get(id=test_id)
        except DiagnosticTest.DoesNotExist:
            return Response({'error': 'Test not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = DiagnosticTestCreateSerializer(test, data=request.data, partial=True)
        if serializer.is_valid():
            test = serializer.save()
            return Response(DiagnosticTestSerializer(test).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
