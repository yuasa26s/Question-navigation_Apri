from django.contrib.auth import authenticate
from rest_framework.response import Response
from rest_framework.decorators import api_view

@api_view(['POST'])
def login(request):
    email = request.data.get('email')
    password = request.data.get('password')

    # Djangoはusernameで認証するので一旦emailをusernameとして扱う
    user = authenticate(username=email, password=password)

    if user is not None:
        return Response({
            "message": "ログイン成功",
            "user_id": user.id,
        })
    else:
        return Response({
            "error": "メールアドレスまたはパスワードが違います"
        }, status=401)