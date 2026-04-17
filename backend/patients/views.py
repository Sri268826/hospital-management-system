from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Patient
from .serializers import PatientSerializer, PatientListSerializer


class PatientRegisterView(APIView):
    def post(self, request):
        serializer = PatientSerializer(data=request.data)
        if serializer.is_valid():
            patient = serializer.save()
            return Response(PatientSerializer(patient).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PatientDetailView(APIView):
    def get(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(PatientSerializer(patient).data)


class PatientListView(APIView):
    def get(self, request):
        patients = Patient.objects.all()
        return Response(PatientListSerializer(patients, many=True).data)


class PatientSearchView(APIView):
    def get(self, request):
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query param q is required'}, status=status.HTTP_400_BAD_REQUEST)
        qs = Patient.objects.filter(name__icontains=query)
        if query.isdigit():
            qs = qs | Patient.objects.filter(patient_id=int(query))
        patients = qs
        return Response(PatientListSerializer(patients, many=True).data)
