from django.utils import translation


class AdminArmenianLanguage:
    """Keep the shop API in English and the admin studio in Armenian."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        admin = request.path.startswith("/api/admin")
        if admin:
            translation.activate("hy")
            request.LANGUAGE_CODE = "hy"
        try:
            return self.get_response(request)
        finally:
            if admin:
                translation.deactivate()
