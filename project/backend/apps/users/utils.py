from django.conf import settings


def set_auth_cookie(response, token, is_refresh=False):
    """
    JWTトークンをクッキーにセットする共通関数
    is_refresh=True の場合は refresh_token としてセットする
    """
    if is_refresh:
        cookie_key = "refresh_token"
        lifetime = settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]
    else:
        cookie_key = settings.SIMPLE_JWT["AUTH_COOKIE"]  # "access_token"
        lifetime = settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"]

    response.set_cookie(
        key=cookie_key,
        value=str(token),
        httponly=settings.SIMPLE_JWT["AUTH_COOKIE_HTTPONLY"],
        secure=not settings.DEBUG,
        samesite=settings.SIMPLE_JWT["AUTH_COOKIE_SAMESITE"],
        max_age=int(lifetime.total_seconds()),
    )
