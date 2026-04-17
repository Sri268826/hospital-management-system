from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate
from patients.models import Patient
from doctors.models import Doctor

class LoginView(APIView):
    def post(self, request):
        role = request.data.get('role')
        user_id = request.data.get('id')  # Token Number or Doctor ID or Username
        password = request.data.get('password')

        if not role or not user_id or not password:
            return Response({'error': 'Please provide role, id, and password'}, status=status.HTTP_400_BAD_REQUEST)

        # Basic hardcoded admin check
        if role.lower() == 'admin':
            if user_id == 'admin' and password == 'admin123':
                return Response({'role': 'admin', 'name': 'System Admin'}, status=status.HTTP_200_OK)
            return Response({'error': 'Invalid admin credentials'}, status=status.HTTP_401_UNAUTHORIZED)
            
        elif role.lower() == 'patient':
            try:
                patient = Patient.objects.get(token_number=user_id)
                if patient.password == password:
                    return Response({
                        'role': 'patient',
                        'id': patient.patient_id,
                        'name': patient.name,
                        'token_number': patient.token_number
                    }, status=status.HTTP_200_OK)
                return Response({'error': 'Invalid password'}, status=status.HTTP_401_UNAUTHORIZED)
            except Patient.DoesNotExist:
                return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
                
        elif role.lower() == 'doctor':
            try:
                # Use name for doctors since they don't have token numbers or specific employee IDs right now
                # In a real system this would be unique employee ID
                doctor = Doctor.objects.filter(name__icontains=user_id).first()
                if doctor and doctor.password == password:
                    return Response({
                        'role': 'doctor',
                        'id': doctor.id,
                        'name': doctor.name,
                        'specialization': doctor.specialization
                    }, status=status.HTTP_200_OK)
                return Response({'error': 'Invalid doctor credentials'}, status=status.HTTP_401_UNAUTHORIZED)
            except Doctor.DoesNotExist:
                return Response({'error': 'Doctor not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Mock staff logins for Lab, Pharmacy, Billing since there are no User models for them yet
        elif role.lower() in ['lab', 'pharmacy', 'billing']:
            if password == 'staff123':
                return Response({'role': role.lower(), 'name': f'{role.capitalize()} Staff'}, status=status.HTTP_200_OK)
            return Response({'error': f'Invalid {role} credentials'}, status=status.HTTP_401_UNAUTHORIZED)

        return Response({'error': 'Invalid role specified'}, status=status.HTTP_400_BAD_REQUEST)
