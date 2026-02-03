# views.py
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import User
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated
from .serializers import UserSerializer
from django.contrib.auth import authenticate 
from django.contrib.auth import update_session_auth_hash 
from django.contrib.auth.password_validation import validate_password


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user 
    old_password = request.data.get('old_password') 
    new_password = request.data.get('new_password')

    if not user.check_password(old_password): 
        return Response(
            {'error': 'Старый пароль неверен'},
            status = status.HTTP_400_BAD_REQUEST
        )
    
    try:
        validate_password(new_password,user)
        user.set_password(new_password)
        user.save()
        # обновляем сессию, чтобы пользователь не вылетал (аптейдим хэш)
        update_session_auth_hash(request, user)
        return Response({'message':'Пароль успешно изменен'})
    except Exception as e: 
            return Response(
            {'error': list(e) if hasattr(e, '__iter__') else str(e)}, 
            status = status.HTTP_400_BAD_REQUEST
            )


@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def manage_current_user(request):
    if request.method == 'GET':
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    elif request.method == 'PATCH':
        serializer = UserSerializer(request.user, data=request.data, partial=True) 
        
        if serializer.is_valid(): 
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)
    
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    password2 = request.data.get('password2')

    if not username or not email or not password:
        return Response(
            {"error": "Все поля обязательны для заполнения"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if password != password2:
        return Response(
            {"password2": "Пароли не совпадают"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if User.objects.filter(username=username).exists():
        return Response(
            {"username": "Пользователь с таким именем уже существует"},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {"email": "Пользователь с таким email уже существует"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user = User.objects.create_user(
        username=username,
        email=email,
        password=password
    )

    refresh = RefreshToken.for_user(user) 
    return Response({
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email
        }
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response(
            {"error": "Email и пароль обязательны"},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = authenticate(email=email, password=password)  

    if user is None:
        return Response(
            {"error": "Неверные учетные данные"},
            status=status.HTTP_401_UNAUTHORIZED
        )

    refresh = RefreshToken.for_user(user)
    return Response({
        'refresh': str(refresh),
        'access': str(refresh.access_token),
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email
        }
    })

