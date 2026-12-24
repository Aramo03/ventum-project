from rest_framework import serializers
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Address


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ("id", "label", "city", "street", "note", "is_default", "created_at")
        read_only_fields = ("id", "created_at")


def own_addresses(user):
    return Address.objects.filter(user=user)


def keep_one_default(user, chosen):
    own_addresses(user).exclude(pk=chosen.pk).update(is_default=False)
    if not chosen.is_default:
        chosen.is_default = True
        chosen.save(update_fields=["is_default"])


class AddressListCreateView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        rows = own_addresses(request.user)
        return Response(AddressSerializer(rows, many=True).data)

    def post(self, request):
        serializer = AddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        make_default = serializer.validated_data.get("is_default") or not own_addresses(request.user).exists()
        address = serializer.save(user=request.user, is_default=make_default)
        if make_default:
            keep_one_default(request.user, address)
        return Response(AddressSerializer(address).data, status=201)


class AddressDetailView(APIView):
    permission_classes = (IsAuthenticated,)

    def get_object(self, request, pk):
        return own_addresses(request.user).filter(pk=pk).first()

    def get(self, request, pk):
        address = self.get_object(request, pk)
        if address is None:
            return Response({"detail": "Not found."}, status=404)
        return Response(AddressSerializer(address).data)

    def patch(self, request, pk):
        address = self.get_object(request, pk)
        if address is None:
            return Response({"detail": "Not found."}, status=404)
        serializer = AddressSerializer(address, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        address = serializer.save()
        if address.is_default:
            keep_one_default(request.user, address)
        elif not own_addresses(request.user).filter(is_default=True).exists():
            keep_one_default(request.user, address)
        return Response(AddressSerializer(address).data)

    def delete(self, request, pk):
        address = self.get_object(request, pk)
        if address is None:
            return Response({"detail": "Not found."}, status=404)
        was_default = address.is_default
        address.delete()
        if was_default:
            nxt = own_addresses(request.user).first()
            if nxt is not None:
                keep_one_default(request.user, nxt)
        return Response(status=204)
