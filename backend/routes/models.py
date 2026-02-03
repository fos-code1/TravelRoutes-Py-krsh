from django.db import models
from accounts.models import User # импортируем нашу пользовательскую модель пользователя

class Location(models.Model):
    name = models.CharField(max_length=200) # название локации, макс. длина 200 символов
    latitude = models.FloatField() # широта, число с плавающей точкой
    longitude = models.FloatField() # долгота, число с плавающей точкой
    description = models.TextField(blank=True) # описание локации, может быть пустым
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name = 'created_locations') # пользователь, создавший локацию, при удалении пользователя удаляются и его локации, foreignkey это связь многие к одному
    created_at = models.DateTimeField(auto_now_add=True) # дата и время создания, устанавливается автоматически при создании

    def __str__(self): # строковое представление объекта
        return self.name
    
class Route(models.Model): # модель маршрута
    title = models.CharField(max_length=200) # название маршрута, макс. длина 200 символов
    description = models.TextField() # описание маршрута
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='routes') # пользователь, создавший маршрут, при удалении пользователя удаляются и его маршруты, 
    locations = models.ManyToManyField(Location, related_name='routes') # множество локаций, связанных с маршрутом, связь многие ко многим, related_name позволяет обращаться к маршрутам из локации через location.routes
    created_at = models.DateTimeField(auto_now_add=True) # дата и время создания, устанавливается автоматически при создании
    updated_at = models.DateTimeField(auto_now=True) # дата и время последнего обновления, обновляется автоматически при сохранении

    def __str__(self):
        return self.title