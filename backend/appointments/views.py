from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Appointment
from .serializers import AppointmentSerializer, AppointmentCreateSerializer
from patients.models import Patient
from django.db import IntegrityError
import datetime

class AppointmentListView(APIView):
    def get(self, request):
        appointments = Appointment.objects.all()
        return Response(AppointmentSerializer(appointments, many=True).data)

    def post(self, request):
        serializer = AppointmentCreateSerializer(data=request.data)
        if serializer.is_valid():
            try:
                appointment = serializer.save()
                return Response(AppointmentSerializer(appointment).data, status=status.HTTP_201_CREATED)
            except IntegrityError:
                return Response(
                    {'error': 'This doctor already has an appointment at the selected date and time. Please choose a different slot.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            except Exception as e:
                return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PatientAppointmentsView(APIView):
    def get(self, request, patient_id):
        appointments = Appointment.objects.filter(patient__patient_id=patient_id)
        return Response(AppointmentSerializer(appointments, many=True).data)

class AppointmentDetailView(APIView):
    def get(self, request, pk):
        try:
            apt = Appointment.objects.get(pk=pk)
            return Response(AppointmentSerializer(apt).data)
        except Appointment.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, pk):
        try:
            apt = Appointment.objects.get(pk=pk)
        except Appointment.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        
        serializer = AppointmentSerializer(apt, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
