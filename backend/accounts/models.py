# accounts/models.py

from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator

class User(AbstractUser):
    email = models.EmailField(unique=True)
    bio = models.TextField(max_length=500, blank=True)
    location = models.CharField(max_length=100, blank=True)
    birth_date = models.DateField(null=True, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    phone_number = models.CharField(max_length=20, blank=True)
    language = models.CharField(
        max_length=10,
        choices=[('ru', 'Русский'), ('en','English')],
        default = 'ru'
    )
    theme = models.CharField(
        max_length=10,
        choices=[('light', 'Светлая'), ('dark','Темная')],
        default = 'light'
    )
    
    birth_date_hidden = models.BooleanField(default = False)
    phone_hidden = models.BooleanField(default = False)
    anonymous_mode = models.BooleanField(default = False)

    USERNAME_FIELD = 'email'    
    REQUIRED_FIELDS = ['username'] 

    def __str__(self):
        return self.email 