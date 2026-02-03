from rest_framework import serializers
from .models import Location, Route

class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = '__all__'

class RouteSerializer(serializers.ModelSerializer):
    location = LocationSerializer(many = True, read_only = True)

    class Meta:
        model = Route
        fields = '__all__'