from rest_framework import serializers
from .models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'bio', 'location', 'avatar', 'birth_date',
                  'phone_number','language','theme','birth_date_hidden', 'anonymous_mode', 'phone_hidden']
        
        def to_internal_value(self, data): # для корректной обработки булевых полей
            # преобразуем true/false в булевые значения
            for field in['birth_date_hidden', 'anonymous_mode']:
                if field in data:
                    val = data[field]
                    data[field] = val in ['true', 'True', True, '1'] 
            return super().to_internal_value(data) 
        