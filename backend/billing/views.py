from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Bill
from .serializers import BillSerializer, BillCreateSerializer
from patients.models import Patient
from diagnosis.models import DiagnosticTest
from pharmacy.models import Prescription


class PatientBillView(APIView):
    def get(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Auto-calculate lab charges from diagnostic tests
        tests = DiagnosticTest.objects.filter(patient=patient)
        test_total = sum(t.test_fee for t in tests)

        prescriptions = Prescription.objects.filter(patient=patient)

        bill, created = Bill.objects.get_or_create(
            patient=patient,
            defaults={
                'consultation_fee': 500.00,
                'lab_charges': float(test_total),
                'medicine_cost': 0.00,
            }
        )

        # Always sync lab_charges from latest test data
        if not created:
            updated = False
            if float(bill.lab_charges) != float(test_total):
                bill.lab_charges = float(test_total)
                updated = True
            if updated:
                bill.save()

        return Response({
            'bill': BillSerializer(bill).data,
            'breakdown': {
                'consultation': {
                    'description': 'Doctor Consultation Fee',
                    'amount': float(bill.consultation_fee)
                },
                'laboratory': {
                    'description': 'Laboratory / Test Charges',
                    'amount': float(bill.lab_charges),
                    'tests': [{'name': t.test_name, 'fee': float(t.test_fee)} for t in tests]
                },
                'medicines': {
                    'description': 'Medicine Costs',
                    'amount': float(bill.medicine_cost),
                    'prescriptions': [p.medicine_name for p in prescriptions]
                },
                'total': float(bill.total)
            }
        })

    def post(self, request, patient_id):
        try:
            patient = Patient.objects.get(patient_id=patient_id)
        except Patient.DoesNotExist:
            return Response({'error': 'Patient not found'}, status=status.HTTP_404_NOT_FOUND)
        
        data = request.data.copy()
        data['patient'] = patient.patient_id
        
        try:
            bill = Bill.objects.get(patient=patient)
            serializer = BillCreateSerializer(bill, data=data, partial=True)
        except Bill.DoesNotExist:
            serializer = BillCreateSerializer(data=data)
        
        if serializer.is_valid():
            bill = serializer.save()
            return Response(BillSerializer(bill).data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
