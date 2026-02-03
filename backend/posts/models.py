from django.db import models
from accounts.models import User # импортируем нашу пользовательскую модель пользователя
from routes.models import Route # импортируем модель маршрута


class Post(models.Model): # модель поста
    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posts') # пользователь, создавший пост, при удалении пользователя удаляются и его посты, related_name для обратной связи
    route = models.ForeignKey(Route, on_delete=models.SET_NULL, null = True, related_name='posts') # маршрут, к которому относится пост, при удалении маршрута удаляются и его посты
    title = models.CharField(max_length=200) # заголовок поста, макс. длина 200 символов
    content = models.TextField() # содержание поста
    created_at = models.DateTimeField(auto_now_add=True) # дата и время создания, устанавливается автоматически при создании

    def __str__(self):
        return self.title
    
class PostImage(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='images') # пост, к которому относится изображение, при удалении поста удаляются и его изображения
    image = models.ImageField(upload_to='post_images/') 
    
      
class Like(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE) # пользователь, поставивший лайк, при удалении пользователя удаляются и его лайки
    post = models.ForeignKey(Post, on_delete=models.CASCADE) # пост, которому поставлен лайк, при удалении поста удаляются и его лайки
    created_at = models.DateTimeField(auto_now_add=True) # дата и время создания лайка, устанавливается автоматически при создании

    class Meta:
        unique_together = ('user', 'post') # уникальная пара пользователь-пост, чтобы пользователь не мог поставить лайк одному и тому же посту несколько раз
        
class Comment(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments') # пост, к которому относится комментарий, при удалении поста удаляются и его комментарии
    author = models.ForeignKey(User, on_delete=models.CASCADE) # пользователь, создавший комментарий, при удалении пользователя удаляются и его комментарии
    content = models.TextField() # содержание комментария
    created_at = models.DateTimeField(auto_now_add=True) # дата и время создания, устанавливается автоматически при создании

    def __str__(self):
        return f'Комментарий от {self.author.username}'