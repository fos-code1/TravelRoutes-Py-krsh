from rest_framework import serializers
from .models import Post, Comment, Like, PostImage

class CommentSerializer(serializers.ModelSerializer):
    author = serializers.SerializerMethodField()
    class Meta:
        model = Comment
        fields = ['id', 'author', 'content', 'created_at']

    def get_author(self, obj):
        return {
                "id": obj.author.id,
                "username": obj.author.username,
                'avatar': obj.author.avatar.url if obj.author.avatar else None
            }

class PostImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PostImage
        fields = ('id', 'image')

class PostSerializer(serializers.ModelSerializer): 
    author = serializers.SerializerMethodField()
    images = PostImageSerializer(many=True, read_only=True) 
    comments = CommentSerializer(many = True, read_only = True)
    likes_count = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = '__all__'

    def get_likes_count(self, obj):
        return obj.like_set.count()
    

    # показывает автора поста с его id, username и avatar
    def get_author(self, obj):
        return {
                "id": obj.author.id,
                "username": obj.author.username,
                'avatar': obj.author.avatar.url if obj.author.avatar else None
                
            }
    
    
