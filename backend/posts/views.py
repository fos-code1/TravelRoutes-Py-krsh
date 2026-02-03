from rest_framework import viewsets, permissions
from .models import Post, PostImage, Comment
from rest_framework.permissions import IsAuthenticatedOrReadOnly, IsAuthenticated, AllowAny
from .serializers import PostSerializer, CommentSerializer
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes

class PostViewSet(viewsets.ModelViewSet): 
    queryset = Post.objects.all().order_by('-created_at') 
    serializer_class = PostSerializer 
    permission_classes = [permissions.IsAuthenticatedOrReadOnly] 
 
    def perform_create(self, serializer): 
        post = serializer.save(author = self.request.user)
        images = self.request.FILES.getlist('images')  
        for image in images:
            PostImage.objects.create(post=post, image=image)



@api_view(['POST'])
@permission_classes([IsAuthenticated])
def comment(request, post_id):
    content = request.data.get('content')
    if not content:
        return Response(
            {"error": "Содержание комментария не может быть пустым"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        post = Post.objects.get(id=post_id)
    except Post.DoesNotExist:
        return Response(
            {"error": "Пост не найден"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    comment = Comment.objects.create(
        post=post,
        author=request.user,
        content=content
    )
    
    serializer = CommentSerializer(comment)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_comments(request, post_id):
    try:
        post = Post.objects.get(id=post_id)
    except Post.DoesNotExist:
        return Response({"error": "Пост не найден"}, status=404)
    
    comments = post.comments.all().order_by('created_at')
    serializer = CommentSerializer(comments, many=True)
    return Response(serializer.data)