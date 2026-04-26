import pytest
from django.contrib.auth.models import User

from apps.organizations.models import Organization
from apps.users.models import UserProfile


@pytest.mark.django_db
class TestBillingSummary:

    # 共通の作成ロジックを関数にする
    def _create_user_with_profile(self, org, name, is_active=True, role="member"):
        user = User.objects.create(username=name, is_active=is_active)
        UserProfile.objects.create(user=user, organization=org, role=role, department="開発部")
        return user

    def test_active_user_count_multiplied_by_unit_price(self):
        """
        [正常系] 基本計算：アクティブユーザーが3人（Admin含む）の場合
        """
        org = Organization.objects.create(name="Test Org", plan="BASIC")

        self._create_user_with_profile(org, "admin", role="admin")
        self._create_user_with_profile(org, "mem1")
        self._create_user_with_profile(org, "mem2")

        res = org.get_billing_summary()
        assert res["active_user_count"] == 3
        assert res["total_amount"] == 3 * res["unit_price"]

    def test_zero_users_results_in_zero_amount(self):
        """
        [境界値] 0名の時は0円
        """
        org = Organization.objects.create(name="Empty Org", plan="BASIC")
        res = org.get_billing_summary()

        assert res["active_user_count"] == 0
        assert res["total_amount"] == 0

    def test_should_ignore_inactive_users_in_count(self):
        """
        [準正常系] 非アクティブユーザーの除外
        """
        org = Organization.objects.create(name="Test Org", plan="BASIC")

        self._create_user_with_profile(org, "admin", role="admin")
        self._create_user_with_profile(org, "mem1")
        self._create_user_with_profile(org, "mem2", is_active=False)

        res = org.get_billing_summary()
        assert res["active_user_count"] == 2
        assert res["total_amount"] == 2 * res["unit_price"]

    def test_no_plan_safety(self):
        """
        [異常系] プランが空文字の場合
        """
        org = Organization.objects.create(name="No Plan Org", plan="")
        res = org.get_billing_summary()

        assert res["total_amount"] == 0
