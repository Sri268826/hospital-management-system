from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Doctor, DoctorNote
from .serializers import DoctorSerializer, DoctorNoteSerializer, DoctorNoteCreateSerializer
from patients.models import Patient
from patients.serializers import PatientSerializer
from pharmacy.models import Prescription
from pharmacy.serializers import PrescriptionCreateSerializer


class DoctorListView(APIView):
    def get(self, request):
        doctors = Doctor.objects.all()
        return Response(DoctorSerializer(doctors, many=True).data)

    def post(self, request):
        serializer = DoctorSerializer(data=request.data)
        if serializer.is_valid():
            doctor = serializer.save()
            return Response(DoctorSerializer(doctor).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PatientHistoryView(APIView):
    """Doctor views a patient's full history"""
    def get(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        notes = DoctorNote.objects.filter(patient=patient)
        prescriptions = Prescription.objects.filter(patient=patient)
        
        from pharmacy.serializers import PrescriptionSerializer
        from diagnosis.models import DiagnosticTest
        from diagnosis.serializers import DiagnosticTestSerializer
        tests = DiagnosticTest.objects.filter(patient=patient)
        
        return Response({
            'patient': PatientSerializer(patient).data,
            'doctor_notes': DoctorNoteSerializer(notes, many=True).data,
            'prescriptions': PrescriptionSerializer(prescriptions, many=True).data,
            'diagnostic_tests': DiagnosticTestSerializer(tests, many=True).data,
        })


class AddDoctorNoteView(APIView):
    def post(self, request):
        serializer = DoctorNoteCreateSerializer(data=request.data)
        if serializer.is_valid():
            note = serializer.save()
            return Response(DoctorNoteSerializer(note).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AddPrescriptionView(APIView):
    def post(self, request):
        serializer = PrescriptionCreateSerializer(data=request.data)
        if serializer.is_valid():
            prescription = serializer.save()
            from pharmacy.serializers import PrescriptionSerializer
            return Response(PrescriptionSerializer(prescription).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AdminStatsView(APIView):
    def get(self, request):
        from patients.models import Patient
        return Response({
            'total_patients': Patient.objects.count(),
            'total_doctors': Doctor.objects.count(),
            'available_doctors': Doctor.objects.filter(available=True).count(),
        })
