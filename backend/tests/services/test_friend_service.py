
import unittest
from unittest.mock import Mock, MagicMock
from services.friend_service import FriendService


class TestFriendService(unittest.TestCase):
    def setUp(self):
        self.mock_repo = Mock()
        self.mock_repo.db = Mock()
        self.service = FriendService(self.mock_repo)

    def test_send_friend_request_self(self):
        with self.assertRaises(ValueError):
            self.service.send_friend_request(1, 1)

    def test_send_friend_request_already_friends(self):
        self.mock_repo.get_friendship.return_value = MagicMock(status="accepted")
        with self.assertRaises(ValueError):
            self.service.send_friend_request(1, 2)

    def test_send_friend_request_pending(self):
        self.mock_repo.get_friendship.return_value = MagicMock(status="pending")
        with self.assertRaises(ValueError):
            self.service.send_friend_request(1, 2)

    def test_send_friend_request_rejected(self):
        rejected = MagicMock(status="rejected", id=5)
        self.mock_repo.get_friendship.return_value = rejected
        self.mock_repo.create_friend_request.return_value = "created"

        result = self.service.send_friend_request(1, 2)

        self.mock_repo.delete_friendship.assert_called_once_with(5)
        self.mock_repo.create_friend_request.assert_called_once()
        self.assertEqual(result, "created")

    def test_accept_friend_request_valid(self):
        friendship = MagicMock(status="pending", receiver_id=2)
        self.mock_repo.get_friendship_by_id.return_value = friendship

        result = self.service.accept_friend_request(1, 2)

        self.assertEqual(result.status, "accepted")
        self.mock_repo.db.commit.assert_called_once()

    def test_accept_friend_request_invalid(self):
        self.mock_repo.get_friendship_by_id.return_value = None
        with self.assertRaises(ValueError):
            self.service.accept_friend_request(1, 2)

    def test_accept_friend_request_already_handled(self):
        friendship = MagicMock(status="accepted", receiver_id=2)
        self.mock_repo.get_friendship_by_id.return_value = friendship

        with self.assertRaises(ValueError) as context:
            self.service.accept_friend_request(1, 2)

        self.assertIn("already accepted or rejected", str(context.exception))

    def test_reject_friend_request_valid(self):
        friendship = MagicMock(receiver_id=2)
        self.mock_repo.get_friendship_by_id.return_value = friendship

        result = self.service.reject_friend_request(1, 2)

        self.mock_repo.db.delete.assert_called_once()
        self.mock_repo.db.commit.assert_called_once()
        self.assertEqual(result, "Friend request rejected and removed")

    def test_reject_friend_request_invalid(self):
        self.mock_repo.get_friendship_by_id.return_value = None
        with self.assertRaises(ValueError):
            self.service.reject_friend_request(1, 2)

    def test_delete_friend(self):
        self.service.delete_friend(10)
        self.mock_repo.delete_friendship.assert_called_once_with(10)


    def test_view_pending_requests(self):
        self.mock_repo.get_pending_requests.return_value = ["req1"]
        self.assertEqual(self.service.view_pending_requests(1), ["req1"])

    def test_view_sent_requests(self):
        self.mock_repo.get_sent_pending_requests.return_value = ["sent1"]
        self.assertEqual(self.service.view_sent_requests(1), ["sent1"])

    def test_view_friends(self):
        self.mock_repo.get_friends.return_value = ["friend1"]
        self.assertEqual(self.service.view_friends(1), ["friend1"])


