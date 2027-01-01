from django.conf import settings
from rest_framework import serializers, status
from rest_framework.decorators import api_view, authentication_classes, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle

from apps.common import client_ip, send_mail_safe

from .models import ProfileComment

THANKS = "Thanks! Your comment will appear once it's been reviewed."


class CommentOutSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileComment
        fields = ["id", "name", "body", "created_at"]


class CommentInSerializer(serializers.Serializer):
    member = serializers.SlugField(max_length=64)
    name = serializers.CharField(max_length=80)
    email = serializers.EmailField()
    body = serializers.CharField(max_length=1000)
    website = serializers.CharField(required=False, allow_blank=True)  # honeypot


@api_view(["GET", "POST"])
@authentication_classes([])
@permission_classes([AllowAny])
@throttle_classes([AnonRateThrottle])
def comments(request):
    if request.method == "GET":
        member = request.query_params.get("member", "")
        qs = ProfileComment.objects.filter(member_slug=member, approved=True)
        return Response(CommentOutSerializer(qs, many=True).data)

    ser = CommentInSerializer(data=request.data)
    ser.is_valid(raise_exception=True)
    data = ser.validated_data
    if data.get("website"):  # bots fill the hidden field — pretend it worked
        return Response({"detail": THANKS}, status=status.HTTP_201_CREATED)
    comment = ProfileComment.objects.create(member_slug=data["member"], name=data["name"].strip(),
                                            email=data["email"], body=data["body"].strip(), ip=client_ip(request))
    admin_url = request.build_absolute_uri(f"/admin/comments/profilecomment/{comment.id}/change/")
    send_mail_safe(
        f"New comment on {comment.member_slug}'s profile — needs approval",
        f"From: {comment.name} <{comment.email}>\n\n{comment.body}\n\nApprove it here: {admin_url}",
        [settings.COMPANY_EMAIL], reply_to=[comment.email],
    )
    return Response({"detail": THANKS}, status=status.HTTP_201_CREATED)
