from rest_framework import serializers


class StripeCheckoutSerializer(serializers.Serializer):
    url = serializers.URLField(help_text="Stripe決済画面のURL")
