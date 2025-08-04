
import unittest
from unittest.mock import Mock, MagicMock
from datetime import datetime, timedelta
from services.post_service import PostService
import os
from unittest.mock import patch
from io import BytesIO


class TestPostService(unittest.TestCase):
    def setUp(self):
        self.user_repo = Mock()
        self.post_repo = Mock()
        self.friendship_repo = Mock()
        self.service = PostService(self.user_repo, self.post_repo, self.friendship_repo)

    def test_get_post_by_id_success(self):
        post = MagicMock()
        post.id = 1
        post.user_id = 1
        post.caption = "Test Caption"
        post.image_url = "/image.jpg"
        post.macros = {"calories": 300}
        post.likes = []
        post.comments = []

        self.post_repo.get_post_by_id.return_value = post
        self.user_repo.get_user_by_id.return_value.username = "tester"

        result = self.service.get_post_by_id(1)
        self.assertEqual(result.id, 1)
        self.assertEqual(result.caption, "Test Caption")
        self.assertEqual(result.username, "tester")

    def test_get_post_by_id_not_found(self):
        self.post_repo.get_post_by_id.return_value = None
        with self.assertRaises(ValueError, msg="Post not found."):
            self.service.get_post_by_id(1)

    def test_get_user_posts_success(self):
        post = MagicMock()
        post.id = 1
        post.user_id = 1
        post.caption = "Post"
        post.image_url = "/image.jpg"
        post.macros = {"calories": 100}
        post.likes = []
        post.comments = []
        post.created_at = datetime.now()

        self.post_repo.get_posts_by_user.return_value = [post]
        self.user_repo.get_user_by_id.return_value.username = "george"

        results = self.service.get_user_posts(user_id=1)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].username, "george")

    def test_get_user_feed_no_friends(self):
        self.friendship_repo.get_friends.return_value = []
        result = self.service.get_user_feed(1)
        self.assertEqual(result, [])

    def test_get_user_feed_with_friend(self):
        friend = MagicMock(sender_id=1, receiver_id=2)
        self.friendship_repo.get_friends.return_value = [friend]

        post = MagicMock()
        post.id = 10
        post.user_id = 2
        post.caption = "Test"
        post.image_url = "/img.jpg"
        post.macros = {"calories": 200}
        post.likes = []
        post.comments = []
        post.created_at = datetime.now()
        self.post_repo.get_posts_by_user_ids.return_value = [post]
        self.user_repo.get_user_by_id.return_value.username = "friend"

        results = self.service.get_user_feed(1)
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].username, "friend")

    def test_like_post_success(self):
        post = MagicMock(user_id=1)
        self.post_repo.get_post_by_id.return_value = post
        self.friendship_repo.get_friends.return_value = []

        like = MagicMock(id=5, user_id=1, post_id=2)
        self.post_repo.add_like.return_value = like

        result = self.service.like_post(1, 2)
        self.assertEqual(result.user_id, 1)
        self.assertEqual(result.post_id, 2)

    def test_like_post_already_liked(self):
        self.post_repo.get_post_by_id.return_value = MagicMock(user_id=1)
        self.friendship_repo.get_friends.return_value = []
        self.post_repo.add_like.return_value = None

        with self.assertRaises(ValueError, msg="already liked"):
            self.service.like_post(1, 2)

    def test_unlike_post_success(self):
        post = MagicMock(user_id=1)
        self.post_repo.get_post_by_id.return_value = post
        self.friendship_repo.get_friends.return_value = []
        self.post_repo.get_like.return_value = MagicMock()

        result = self.service.unlike_post(1, 2)
        self.assertEqual(result["message"], "Like removed successfully")
        self.post_repo.remove_like.assert_called_once_with(1, 2)

    def test_unlike_post_not_liked(self):
        self.post_repo.get_post_by_id.return_value = MagicMock(user_id=1)
        self.friendship_repo.get_friends.return_value = []
        self.post_repo.get_like.return_value = None

        with self.assertRaises(ValueError, msg="haven't liked"):
            self.service.unlike_post(1, 2)

    def test_comment_on_post_success(self):
        post = MagicMock(user_id=1, comments=[MagicMock(user_id=2)])
        self.post_repo.get_post_by_id.return_value = post
        self.friendship_repo.get_friends.return_value = []

        comment = MagicMock()
        comment.id = 5
        comment.user_id = 1
        comment.post_id = 2
        comment.text = "Nice!"
        comment.created_at = datetime.now()

        self.post_repo.add_comment.return_value = comment
        self.user_repo.get_user_by_id.return_value.username = "george"

        result = self.service.comment_on_post(1, 2, "Nice!")
        self.assertEqual(result.text, "Nice!")
        self.assertEqual(result.username, "george")

    def test_comment_on_post_empty(self):
        self.post_repo.get_post_by_id.return_value = MagicMock(user_id=1, comments=[])
        self.friendship_repo.get_friends.return_value = []

        with self.assertRaises(ValueError, msg="empty"):
            self.service.comment_on_post(1, 2, "   ")

    def test_comment_on_post_limit(self):
        comments = [MagicMock(user_id=1), MagicMock(user_id=1), MagicMock(user_id=1)]
        post = MagicMock(user_id=1, comments=comments)
        self.post_repo.get_post_by_id.return_value = post
        self.friendship_repo.get_friends.return_value = []

        with self.assertRaises(ValueError, msg="only comment up to 3 times"):
            self.service.comment_on_post(1, 2, "ok")

    def test_get_user_nutrition_statistics_success(self):
        post = MagicMock()
        post.created_at = datetime.now()
        post.macros = {"calories": 1000, "protein": 40, "carbs": 80, "fats": 30}
        self.post_repo.get_user_posts_in_range.return_value = [post]

        result = self.service.get_user_nutrition_statistics(
            user_id=1,
            start_date=datetime.now().strftime("%Y-%m-%d"),
            end_date=datetime.now().strftime("%Y-%m-%d")
        )

        self.assertEqual(result.total_days_considered, 1)
        self.assertGreater(result.average_calories, 0)
        self.assertAlmostEqual(result.protein_distribution + result.carbs_distribution + result.fats_distribution, 100.0, delta=0.1)

    def test_get_user_nutrition_statistics_invalid_date(self):
        with self.assertRaises(ValueError, msg="Invalid date format"):
            self.service.get_user_nutrition_statistics(1, "2020-13-01", "2020-01-01")

    @patch("shutil.copyfileobj")
    @patch("uuid.uuid4")
    def test_save_post_image_valid(self, mock_uuid, mock_copy):
        mock_uuid.return_value.hex = "abc123"
        mock_file = MagicMock()
        mock_file.filename = "image.jpg"
        mock_file.file = BytesIO(b"data")

        path = self.service.save_post_image(user_id=5, file=mock_file)

        self.assertTrue(path.startswith("/post_pictures/5_abc123"))
        mock_copy.assert_called_once()

    def test_validate_file_valid(self):
        mock_file = MagicMock()
        mock_file.filename = "photo.png"
        mock_file.file.tell.return_value = 1024
        mock_file.file.seek.side_effect = lambda *args: None

        try:
            self.service._validate_file(mock_file)
        except Exception:
            self.fail("_validate_file should not raise for valid file")

    def test_validate_file_invalid_format(self):
        mock_file = MagicMock()
        mock_file.filename = "photo.gif"

        with self.assertRaises(ValueError, msg="Invalid file format"):
            self.service._validate_file(mock_file)

    def test_validate_file_too_large(self):
        mock_file = MagicMock()
        mock_file.filename = "image.jpg"
        mock_file.file.tell.return_value = 3 * 1024 * 1024
        mock_file.file.seek.side_effect = lambda *args: None

        with self.assertRaises(ValueError, msg="File too large"):
            self.service._validate_file(mock_file)

    @patch.object(PostService, "save_post_image")
    def test_create_user_post_with_image(self, mock_save):
        mock_save.return_value = "/post_pictures/fake.jpg"

        post = MagicMock()
        post.id = 10
        post.user_id = 1
        post.user.username = "george"
        post.caption = "caption"
        post.image_url = "/post_pictures/fake.jpg"
        post.macros = {"calories": 100}
        post.likes = []
        post.comments = []
        post.created_at = datetime.now()

        self.post_repo.create_post.return_value = post

        result = self.service.create_user_post(
            user_id=1,
            caption="caption",
            file=MagicMock(),
            macros={"calories": 100}
        )

        self.assertEqual(result.caption, "caption")
        self.assertEqual(result.username, "george")
        self.assertTrue(str(result.image_url).endswith(".jpg") or str(result.image_url).endswith(".jpeg") or str(
            result.image_url).endswith(".png"))

    def test_validate_post_access_not_found(self):
        self.post_repo.get_post_by_id.return_value = None
        with self.assertRaises(ValueError) as ctx:
            self.service._validate_post_access(user_id=1, post_id=999)
        self.assertIn("Post not found", str(ctx.exception))

    def test_validate_post_access_access_denied(self):
        post = MagicMock(user_id=999)
        self.post_repo.get_post_by_id.return_value = post
        self.friendship_repo.get_friends.return_value = []

        with self.assertRaises(ValueError) as ctx:
            self.service._validate_post_access(user_id=1, post_id=10)
        self.assertIn("Access denied", str(ctx.exception))

    def test_calculate_averages_empty(self):
        result = self.service._calculate_averages([])
        expected = {
            "average_calories": 0,
            "average_protein": 0,
            "average_carbs": 0,
            "average_fats": 0,
            "total_days_considered": 0
        }
        self.assertEqual(result, expected)

    def test_calculate_distribution_empty(self):
        result = self.service._calculate_distribution([])
        expected = {
            "protein_distribution": 0,
            "carbs_distribution": 0,
            "fats_distribution": 0
        }
        self.assertEqual(result, expected)

    def test_calculate_distribution_zero_kcal(self):
        days = [{"protein": 0, "carbs": 0, "fats": 0}]
        result = self.service._calculate_distribution(days)
        expected = {
            "protein_distribution": 0,
            "carbs_distribution": 0,
            "fats_distribution": 0
        }
        self.assertEqual(result, expected)


