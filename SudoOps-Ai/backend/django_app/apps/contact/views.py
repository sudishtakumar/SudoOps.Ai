from django.conf import settings
from rest_framework import serializers, status
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from apps.common import client_ip, send_mail_safe

from .models import ContactMessage

THANKS = "Thanks — we've got your message and will reply within 1 business hour."


class ContactSerializer(serializers.ModelSerializer):
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)  # honeypot

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "company", "inquiry", "message", "website"]
        extra_kwargs = {"message": {"max_length": 5000}}


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def contact(request):
    ser = ContactSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    if ser.validated_data.pop("website", ""):  # bots fill the hidden field — pretend it worked
        return Response({"detail": THANKS}, status=status.HTTP_201_CREATED)
    msg = ser.save(ip=client_ip(request))
    send_mail_safe(
        f"[{msg.get_inquiry_display()}] New message from {msg.name}",
        f"Name:    {msg.name}\nEmail:   {msg.email}\nCompany: {msg.company or '—'}\nTopic:   {msg.get_inquiry_display()}\n\n"
        f"{msg.message}",
        [settings.COMPANY_EMAIL], cc=[settings.OWNER_EMAIL], reply_to=[msg.email],
    )
    return Response({"detail": THANKS}, status=status.HTTP_201_CREATED)
