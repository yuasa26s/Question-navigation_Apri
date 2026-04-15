from rest_framework import exceptions
from rest_framework.authentication import CSRFCheck
from rest_framework_simplejwt.authentication import JWTAuthentication


class CustomJWTAuthentication(JWTAuthentication):
    def authenticate(self, request):
        header = self.get_header(request)
        if header is not None:
            raw_token = self.get_raw_token(header)
        else:
            # Cookieから取得する場合
            raw_token = request.COOKIES.get("access_token")

            # CSRFチェックの強制
            if raw_token is not None:
                self.enforce_csrf(request)

        if raw_token is None:
            return None

        validated_token = self.get_validated_token(raw_token)
        return self.get_user(validated_token), validated_token

    def enforce_csrf(self, request):
        """
        Cookie認証を使用している場合にCSRF検証を強制する
        """
        check = CSRFCheck(request)
        # process_viewは検証に失敗すると理由(文字列)を返し、成功するとNoneを返す
        reason = check.process_view(request, None, (), {})
        if reason:
            raise exceptions.PermissionDenied(f"CSRF Failed: {reason}")
